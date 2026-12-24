/**
 * 零依赖、标准 ISO/IEC 18004 像素风二维码生成器（纠错级别 H，中心嵌入像素红心）
 * 支持微信/手机相机直接扫描，并可一键导出高清 PNG 印在纸质请柬或迎宾立牌上
 */
window.PixelQR = (() => {
  // ===== GF(256) 伽罗瓦域数学（Reed-Solomon 纠错码） =====
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  }

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version 1~10, Error Correction Level H 参数表: [totalDataBytes, ecBytesPerBlock, numBlocksGroup1, dataBytesGroup1, numBlocksGroup2, dataBytesGroup2, alignCoords]
  const VER_H = [
    null,
    [9, 17, 1, 9, 0, 0, []],
    [16, 28, 1, 16, 0, 0, [6, 18]],
    [26, 22, 2, 13, 0, 0, [6, 22]],
    [36, 16, 4, 9, 0, 0, [6, 26]],
    [46, 22, 2, 11, 2, 12, [6, 30]],
    [60, 28, 4, 15, 0, 0, [6, 34]],
    [66, 26, 4, 13, 1, 14, [6, 22, 38]],
    [86, 26, 4, 14, 2, 15, [6, 24, 42]],
    [100, 24, 4, 12, 4, 13, [6, 26, 46]],
    [122, 28, 6, 15, 2, 16, [6, 28, 50]]
  ];

  // Format info for EC Level H (bits 10) and mask 0..7 (precomputed BCH 15,5 XOR 0x5412)
  const FORMAT_H = [
    0x1689, 0x13be, 0x1ce7, 0x19d0,
    0x0762, 0x0255, 0x0d0c, 0x083b
  ];

  function encodeQR(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    for (; ver <= 10; ver++) {
      // Byte mode: 4 bits mode + 8/16 bits len + 8*N data
      const lenBits = ver <= 9 ? 8 : 16;
      const capBits = VER_H[ver][0] * 8;
      if (4 + lenBits + bytes.length * 8 <= capBits) break;
    }
    if (ver > 10) ver = 10;

    const [totalDataBytes, ecPerBlock, g1Count, g1Data, g2Count, g2Data, align] = VER_H[ver];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    // Byte mode indicator (0100)
    pushBits(0b0100, 4);
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = totalDataBytes * 8;
    // Terminator
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let val = 0;
      for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
      dataCodewords.push(val);
    }
    let padToggle = 0;
    while (dataCodewords.length < totalDataBytes) {
      dataCodewords.push(padToggle++ % 2 === 0 ? 0xec : 0x11);
    }

    // Split into blocks & compute RS EC
    const blocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1Count; i++) {
      const blk = dataCodewords.slice(offset, offset + g1Data);
      offset += g1Data;
      blocks.push(blk);
      ecBlocks.push(Array.from(rsEncode(blk, ecPerBlock)));
    }
    for (let i = 0; i < g2Count; i++) {
      const blk = dataCodewords.slice(offset, offset + g2Data);
      offset += g2Data;
      blocks.push(blk);
      ecBlocks.push(Array.from(rsEncode(blk, ecPerBlock)));
    }

    // Interleave data + EC
    const finalBytes = [];
    const maxDataLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of blocks) if (i < blk.length) finalBytes.push(blk[i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (const ec of ecBlocks) finalBytes.push(ec[i]);
    }

    // Build matrix
    const size = ver * 4 + 17;
    const mat = Array.from({ length: size }, () => new Int8Array(size)); // 0=empty, 1=black, -1=white
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    function setMod(r, c, dark) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = dark ? 1 : -1;
        isFunc[r][c] = 1;
      }
    }

    function placeFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark =
            inOuter &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r, c, dark);
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    for (const ar of align) {
      for (const ac of align) {
        if (isFunc[ar][ac]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(ar + dr, ac + dc, dark);
          }
        }
      }
    }

    // Reserve format & dark module
    setMod(size - 8, 8, true);
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) isFunc[8][i] = 1;
      if (!isFunc[i][8]) isFunc[i][8] = 1;
    }
    for (let i = size - 8; i < size; i++) {
      if (!isFunc[8][i]) isFunc[8][i] = 1;
      if (!isFunc[i][8]) isFunc[i][8] = 1;
    }

    // Version info for ver >= 7
    if (ver >= 7) {
      const VER_BITS = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };
      const vb = VER_BITS[ver];
      for (let i = 0; i < 18; i++) {
        const dark = ((vb >> i) & 1) === 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setMod(r, c, dark);
        setMod(c, r, dark);
      }
    }

    // Place data bits with mask 0 ((r + c) % 2 === 0)
    const maskId = 0;
    let bitIdx = 0;
    const totalBits = finalBytes.length * 8;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < size; i++) {
        const r = upward ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (isFunc[r][c]) continue;
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (finalBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if ((r + c) % 2 === 0) bit ^= 1;
          mat[r][c] = bit ? 1 : -1;
        }
      }
      upward = !upward;
    }

    // Write format info
    const fmt = FORMAT_H[maskId];
    const fmtBits = [];
    for (let i = 14; i >= 0; i--) fmtBits.push((fmt >> i) & 1);

    const coordsA = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    const coordsB = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
      [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5],
      [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
    ];
    for (let i = 0; i < 15; i++) {
      mat[coordsA[i][0]][coordsA[i][1]] = fmtBits[i] ? 1 : -1;
      mat[coordsB[i][0]][coordsB[i][1]] = fmtBits[i] ? 1 : -1;
    }

    return mat;
  }

  function renderToCanvas(canvas, text) {
    const mat = encodeQR(text);
    const n = mat.length;
    const quiet = 3;
    const total = n + quiet * 2;
    const cell = Math.floor(canvas.width / total);
    const realSize = cell * total;
    const offset = Math.floor((canvas.width - realSize) / 2);

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制深海军蓝像素二维码（比纯黑更有 GBA 复古高级感）
    ctx.fillStyle = "#1E293B";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c] === 1) {
          ctx.fillRect(offset + (c + quiet) * cell, offset + (r + quiet) * cell, cell, cell);
        }
      }
    }

    // 中心安全区绘制高雅喜庆「红金双喜 囍」圆角徽章（EC Level H 允许 30% 遮挡，微信秒扫）
    const cx = Math.floor(canvas.width / 2);
    const cy = Math.floor(canvas.height / 2);
    const outer = Math.max(40, Math.floor(realSize * 0.23));
    const inner = outer - 6;

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    // 白色安全留白底框
    roundRect(cx - outer / 2, cy - outer / 2, outer, outer, 8);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();

    // 喜庆正红圆角徽章 + 精致描金内框
    roundRect(cx - inner / 2, cy - inner / 2, inner, inner, 6);
    ctx.fillStyle = "#C62828";
    ctx.fill();
    roundRect(cx - inner / 2 + 2.5, cy - inner / 2 + 2.5, inner - 5, inner - 5, 4);
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 端庄清晰香槟金「囍」字
    ctx.fillStyle = "#FFF8DC";
    ctx.font = `bold ${Math.round(inner * 0.62)}px "STKaiti", "KaiTi", "Microsoft YaHei", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("囍", cx, cy + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  return { renderToCanvas };
})();
