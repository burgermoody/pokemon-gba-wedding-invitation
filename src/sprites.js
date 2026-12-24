/**
 * GBA Pokémon Gen-3 风格像素精灵与场景绘制库（高精细轮廓增强版）
 * 角色尺寸升级至 ~20x26px，带完整 GBA 暗色描边与四关专属高辨识度穿搭：
 * - 林小满：高个宽肩、短碎发、银框眼镜；Ch1蓝白校服 / Ch2黑马甲+SONY相机 / Ch3深棕冲锋衣 / Ch4黑西装红领结
 * - 苏晴：娇小身高差、飘逸长卷发+刘海+腮红+耳环；Ch1白衬衫红领结百褶裙 / Ch2温柔针织开衫+斜挎包长裙 / Ch3棕白针织帽+白羽绒服+钻戒 / Ch4超大白蝴蝶结头纱蓬蓬婚纱
 */

window.PixelArt = (() => {
  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // ===== 预加载 5 套 GitHub Universal LPC 专业 64x64 四方向精灵图 + 高精像素场景图 =====
  const lpcSheets = {};
  ["groom_wedding", "groom_casual", "groom_campus_lpc", "bride_wedding", "bride_wedding_ch4", "bride_eng_red", "bride_casual", "bride_campus_lpc", "brother_lpc"].forEach((key) => {
    const img = new Image();
    img.src = `./assets/sprites/${key}.png?v=6`;
    lpcSheets[key] = img;
  });

  const ch1BgImg = new Image();
  ch1BgImg.src = "./assets/bg/ch1_campus_bg.jpg?v=1";

  const chUniBgImg = new Image();
  chUniBgImg.src = "./assets/bg/ch_uni_bg.jpg?v=2";

  const ch2BgImg = new Image();
  ch2BgImg.src = "./assets/bg/ch2_coast_bg.jpg?v=1";

  const ch3BgImg = new Image();
  ch3BgImg.src = "./assets/bg/ch3_fuji_bg.jpg?v=1";

  const chEngBgImg = new Image();
  chEngBgImg.src = "./assets/bg/ch_eng_bg.jpg?v=2";

  const hallBgImg = new Image();
  hallBgImg.src = "./assets/bg/ch4_hall_bg.jpg?v=1";

  const npcSprites = {};
  ["roommate_capybara", "brother_nailong"].forEach((key) => {
    const img = new Image();
    img.src = `./assets/sprites/${key}.png?v=4`;
    npcSprites[key] = img;
  });

  const DIR_ROW = { up: 0, left: 1, down: 2, right: 3 };

  function drawLpcSprite(ctx, sheet, px, py, dir, frame, scale = 0.56, yShift = 0) {
    const row = DIR_ROW[dir] ?? 2;
    const col = frame % 9;
    const dw = Math.round(64 * scale);
    const dh = Math.round(64 * scale);
    // 将脚底对齐到 py + 22，水平居中于 px + 8
    const dx = Math.round(px + 8 - dw / 2);
    const dy = Math.round(py + 23 - dh + yShift);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet, col * 64, row * 64, 64, 64, dx, dy, dw, dh);
  }

  // ===== 精细像素角色绘制（优先使用 LPC 专业精灵图） =====
  function drawCharacter(ctx, x, y, opts = {}) {
    const {
      role = "groom",
      dir = "down",
      frame = 0,
      outfit = "fuji",
      pose = "walk"
    } = opts;

    const px = Math.round(x);
    const py = Math.round(y);
    const step = frame % 2;
    const tick = Math.floor(Date.now() / 240) % 2;

    // 第4关弟弟 NPC：超萌像素奶龙！
    if (role === "brother") {
      const nl = npcSprites.brother_nailong;
      if (nl && nl.complete && nl.naturalWidth > 0) {
        const bob = Math.floor(Date.now() / 380) % 2 === 0 ? 0 : -1;
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.fillRect(px + 1, py + 19, 14, 3);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(nl, px - 7, py - 8 + bob, 30, 30);
        ctx.imageSmoothingEnabled = false;
        return;
      }
    }

    // 第1关室友 NPC：头顶小橘子的水豚噜噜！
    if (role === "roommate") {
      const capy = npcSprites.roommate_capybara;
      if (capy && capy.complete && capy.naturalWidth > 0) {
        const bob = Math.floor(Date.now() / 480) % 2 === 0 ? 0 : -1;
        ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
        ctx.fillRect(px + 2, py + 19, 13, 3);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(capy, px - 7, py - 8 + bob, 30, 30);
        ctx.imageSmoothingEnabled = false;
        return;
      }
    }

    // 优先使用已加载的 LPC 专业 4 方向 9 帧行走精灵图！
    if (role === "groom" || role === "bride") {
      const sheetKey =
        role === "groom"
          ? outfit === "wedding"
            ? "groom_wedding"
            : outfit === "campus"
            ? "groom_campus_lpc"
            : "groom_casual"
          : outfit === "wedding"
          ? "bride_wedding_ch4"
          : outfit === "eng"
          ? "bride_eng_red"
          : outfit === "campus"
          ? "bride_campus_lpc"
          : outfit === "fuji"
          ? "bride_wedding"
          : "bride_casual";
      const sheet = lpcSheets[sheetKey];
      if (sheet && sheet.complete && sheet.naturalWidth > 0) {
        // 脚底阴影
        ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
        ctx.fillRect(px + 1, py + 19, 14, 3);

        // 男女主微妙身高差（林小满 0.58，苏晴 0.54）
        const scale = role === "groom" ? 0.58 : 0.54;

        if (role === "groom" && pose === "kneel") {
          // 单膝跪地：角色下蹲 + 前方高举闪烁红色钻戒盒！
          drawLpcSprite(ctx, sheet, px, py, "right", 0, scale, 4);
          rect(ctx, px + 14, py + 8, 5, 4, "#B91C1C");
          rect(ctx, px + 15, py + 9, 3, 2, "#EF4444");
          rect(ctx, px + 15, py + 6, 3, 2, "#E0F2FE");
          if (tick === 0) {
            rect(ctx, px + 16, py + 3, 1, 2, "#FEF08A");
            rect(ctx, px + 19, py + 6, 2, 1, "#FEF08A");
            rect(ctx, px + 13, py + 5, 1, 1, "#FFFFFF");
          }
          return;
        }

        if (pose === "celebrate") {
          // 富士山求婚成功欢呼：欢快跳跃 + 钻戒蓝光星芒！
          const hop = tick === 0 ? -3 : 0;
          drawLpcSprite(ctx, sheet, px, py, "down", 0, scale, hop);
          if (role === "bride" && tick === 0) {
            rect(ctx, px + 13, py - 5, 3, 3, "#7DD3FC");
            rect(ctx, px + 14, py - 6, 1, 5, "#FFFFFF");
            rect(ctx, px + 12, py - 4, 5, 1, "#FFFFFF");
          }
          return;
        }

        const drawDir = pose === "photo" ? "up" : pose === "surprised" ? "left" : dir;
        drawLpcSprite(ctx, sheet, px, py, drawDir, frame, scale, 0);

        // 婚礼专属：婚纱周围流动的细碎星光微闪（增强婚纱华丽质感！）
        if (role === "bride" && outfit === "wedding") {
          const sp = Math.floor(Date.now() / 280) % 4;
          const pts = [
            [px - 4, py + 4],
            [px + 18, py + 2],
            [px - 2, py + 16],
            [px + 17, py + 15]
          ];
          const [sx, sy] = pts[sp];
          rect(ctx, sx, sy, 2, 2, "#FFFFFF");
          rect(ctx, sx - 1, sy, 4, 1, "#FEF08A");
          rect(ctx, sx, sy - 1, 1, 4, "#FEF08A");
        }

        // 第3关拍照姿势：在姐姐身前画一个微微发光的小手机屏幕
        if (role === "bride" && pose === "photo") {
          rect(ctx, px + 6, py - 2, 4, 3, "#1E293B");
          rect(ctx, px + 7, py - 1, 2, 1, "#7DD3FC");
        }
        return;
      }
    }

    // 室友 NPC（第1关爆料王） & 弟弟 NPC（第4关专属新婚寄语彩蛋！）
    if (role === "roommate" || role === "brother") {
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.fillRect(px + 2, py + 20, 14, 3);
      const by = py + tick;
      rect(ctx, px + 3, by + 0, 12, 2, "#1A1624");
      rect(ctx, px + 2, by + 1, 14, 5, role === "brother" ? "#1E222D" : "#4E342E");
      rect(ctx, px + 4, by + 4, 10, 7, "#F5CFA8");
      rect(ctx, px + 5, by + 6, 2, 2, "#1A1624");
      rect(ctx, px + 11, by + 6, 2, 2, "#1A1624");
      rect(ctx, px + 7, by + 9, 4, 1, role === "brother" ? "#E11D48" : "#D84315");
      if (role === "brother") {
        // 弟弟穿帅气藏青小西装 + 红色胸花！
        rect(ctx, px + 2, by + 11, 14, 7, "#1E3A8A");
        rect(ctx, px + 6, by + 11, 6, 6, "#FFFFFF");
        rect(ctx, px + 8, by + 12, 2, 3, "#E11D48");
        rect(ctx, px + 4, py + 18, 4, 4, "#1E293B");
        rect(ctx, px + 10, py + 18, 4, 4, "#1E293B");
      } else {
        rect(ctx, px + 2, by + 11, 14, 7, "#D97706");
        rect(ctx, px + 3, by + 12, 12, 5, "#FBBF24");
        rect(ctx, px + 4, py + 18, 4, 4, "#334155");
        rect(ctx, px + 10, py + 18, 4, 4, "#334155");
      }
      return;
    }

    // 脚底阴影
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(px + 2, py + 20, 14, 3);

    // ===== 特殊姿势 1：林小满单膝跪地举钻戒盒（富士山求婚） =====
    if (role === "groom" && pose === "kneel") {
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(px + 1, py + 20, 16, 3);
      // 头部轮廓 + 短碎发 + 银框眼镜
      rect(ctx, px + 3, py + 1, 11, 10, "#1A1624");
      rect(ctx, px + 4, py + 2, 9, 4, "#1E222D");
      rect(ctx, px + 5, py + 2, 3, 1, "#475569"); // 发丝高光
      rect(ctx, px + 5, py + 5, 8, 6, "#F7D3B5");
      rect(ctx, px + 4, py + 5, 2, 3, "#1E222D");
      // 眼镜
      rect(ctx, px + 9, py + 7, 4, 2, "#475569");
      rect(ctx, px + 10, py + 7, 2, 2, "#BAE6FD");
      // 深棕连帽外套
      rect(ctx, px + 2, py + 11, 10, 7, "#1A1624");
      rect(ctx, px + 3, py + 12, 8, 5, "#3E2B22");
      rect(ctx, px + 4, py + 12, 6, 2, "#5C4033");
      // 伸出的手臂 + 红色天鹅绒戒指盒 + 闪烁钻戒
      rect(ctx, px + 11, py + 11, 6, 3, "#3E2B22");
      rect(ctx, px + 16, py + 10, 2, 2, "#F7D3B5");
      rect(ctx, px + 16, py + 6, 5, 4, "#B91C1C");
      rect(ctx, px + 17, py + 7, 3, 2, "#EF4444");
      rect(ctx, px + 17, py + 5, 3, 2, "#E0F2FE");
      if (tick === 0) {
        rect(ctx, px + 18, py + 2, 1, 2, "#FEF08A");
        rect(ctx, px + 21, py + 5, 2, 1, "#FEF08A");
        rect(ctx, px + 15, py + 4, 1, 1, "#FFFFFF");
      }
      // 单膝跪地黑裤 + 运动鞋
      rect(ctx, px + 2, py + 18, 5, 3, "#1E2028");
      rect(ctx, px + 8, py + 16, 5, 5, "#2B2F3C");
      rect(ctx, px + 10, py + 20, 4, 2, "#E2E8F0");
      return;
    }

    // ===== 特殊姿势 2：双臂高举欢呼（富士山结局） =====
    if (pose === "celebrate") {
      const by = py - tick;
      if (role === "groom") {
        // 高挑林小满（比女主高 3px）
        rect(ctx, px - 1, by - 1, 3, 9, "#3E2B22");
        rect(ctx, px + 16, by - 1, 3, 9, "#3E2B22");
        rect(ctx, px - 1, by - 3, 3, 2, "#F7D3B5");
        rect(ctx, px + 16, by - 3, 3, 2, "#F7D3B5");
        // 头 + 短发 + 银框眼镜 + 露齿大笑
        rect(ctx, px + 3, by - 4, 12, 11, "#1A1624");
        rect(ctx, px + 4, by - 3, 10, 4, "#1E222D");
        rect(ctx, px + 6, by - 3, 4, 1, "#475569");
        rect(ctx, px + 4, by + 0, 10, 7, "#F7D3B5");
        rect(ctx, px + 4, by + 2, 4, 2, "#475569");
        rect(ctx, px + 10, by + 2, 4, 2, "#475569");
        rect(ctx, px + 5, by + 2, 2, 1, "#BAE6FD");
        rect(ctx, px + 11, by + 2, 2, 1, "#BAE6FD");
        rect(ctx, px + 7, by + 5, 4, 1, "#FFFFFF");
        // 宽肩深棕外套
        rect(ctx, px + 2, by + 7, 14, 8, "#1A1624");
        rect(ctx, px + 3, by + 8, 12, 6, "#3E2B22");
        rect(ctx, px + 5, by + 9, 8, 4, "#543B2F");
        // 黑长裤 + 鞋
        rect(ctx, px + 4, by + 15, 4, 5, "#1E2028");
        rect(ctx, px + 10, by + 15, 4, 5, "#1E2028");
        rect(ctx, px + 4, by + 20, 4, 2, "#E2E8F0");
        rect(ctx, px + 10, by + 20, 4, 2, "#E2E8F0");
      } else {
        // 娇小苏晴（+3px 身高差！复古棕白针织帽 + 飘逸长黑发 + 白色羽绒服 + 闪亮钻戒！）
        const sy = by + 2;
        rect(ctx, px + 0, sy + 1, 3, 7, "#FFFFFF");
        rect(ctx, px + 15, sy + 1, 3, 7, "#FFFFFF");
        rect(ctx, px + 0, sy - 1, 3, 2, "#FDE2CC");
        rect(ctx, px + 15, sy - 1, 3, 2, "#FDE2CC");
        // 举起的手上闪亮大钻戒！
        if (tick === 0) {
          rect(ctx, px + 15, sy - 4, 3, 3, "#7DD3FC");
          rect(ctx, px + 16, sy - 5, 1, 5, "#FFFFFF");
          rect(ctx, px + 14, sy - 3, 5, 1, "#FFFFFF");
        }
        // 垂肩长卷发
        rect(ctx, px + 1, sy + 1, 16, 13, "#17141D");
        rect(ctx, px + 0, sy + 5, 3, 9, "#17141D");
        rect(ctx, px + 15, sy + 5, 3, 9, "#17141D");
        // 棕白花纹针织毛线帽（照片7富士山同款！）
        rect(ctx, px + 3, sy - 4, 12, 5, "#F8F5EE");
        rect(ctx, px + 4, sy - 3, 10, 2, "#6D4C41");
        rect(ctx, px + 5, sy - 3, 2, 1, "#F8F5EE");
        rect(ctx, px + 9, sy - 3, 2, 1, "#F8F5EE");
        rect(ctx, px + 12, sy - 3, 1, 1, "#F8F5EE");
        // 脸 + 大眼 + 腮红
        rect(ctx, px + 4, sy + 1, 10, 7, "#FDE2CC");
        rect(ctx, px + 5, sy + 3, 2, 2, "#17141D");
        rect(ctx, px + 11, sy + 3, 2, 2, "#17141D");
        rect(ctx, px + 5, sy + 3, 1, 1, "#FFFFFF");
        rect(ctx, px + 11, sy + 3, 1, 1, "#FFFFFF");
        rect(ctx, px + 4, sy + 5, 2, 1, "#FF8FA3");
        rect(ctx, px + 12, sy + 5, 2, 1, "#FF8FA3");
        // 围巾 + 白色蓬松羽绒服 + 灰阔腿裤
        rect(ctx, px + 4, sy + 8, 10, 2, "#5D4037");
        rect(ctx, px + 3, sy + 10, 12, 5, "#FFFFFF");
        rect(ctx, px + 3, sy + 12, 12, 1, "#CBD5E1");
        rect(ctx, px + 4, sy + 15, 4, 4, "#64748B");
        rect(ctx, px + 10, sy + 15, 4, 4, "#64748B");
        rect(ctx, px + 4, sy + 19, 4, 1, "#F8FAFC");
        rect(ctx, px + 10, sy + 19, 4, 1, "#F8FAFC");
      }
      return;
    }

    // ===== 常规 4 方向高精细绘制 =====
    const bob = step === 1 ? -1 : 0;

    if (role === "groom") {
      // 【男主 · 林小满】：高大（by = py - 4）、宽肩、短碎发、银框眼镜
      const by = py - 4 + bob;
      let coat = "#3E2B22";
      let coatHi = "#543B2F";
      let pants = "#1E2028";
      let shoe = "#E2E8F0";

      if (outfit === "campus") {
        coat = "#1D4ED8"; // 高中蓝白运动校服
        coatHi = "#EFF6FF";
        pants = "#1E3A8A";
        shoe = "#FFFFFF";
      } else if (outfit === "travel") {
        coat = "#1F2937"; // 长沙橘子洲同款：黑色马甲 + 浅灰拉链卫衣！
        coatHi = "#D1D5DB";
        pants = "#111827";
        shoe = "#F1F5F9";
      } else if (outfit === "wedding") {
        coat = "#11131C"; // 黑色双排扣婚礼西装
        coatHi = "#252B3D";
        pants = "#0F111A";
        shoe = "#1E293B";
      }

      // 头部外轮廓 + 短碎发（露额帅气短发）
      rect(ctx, px + 3, by + 0, 12, 11, "#1A1624");
      rect(ctx, px + 4, by - 1, 10, 2, "#1A1624");
      rect(ctx, px + 4, by + 1, 10, 4, "#1E222D");
      rect(ctx, px + 6, by + 1, 4, 1, "#475569"); // 发顶高光

      if (dir === "up") {
        rect(ctx, px + 4, by + 2, 10, 8, "#1E222D");
        rect(ctx, px + 5, by + 8, 8, 2, "#F7D3B5"); // 后颈
      } else {
        rect(ctx, px + 4, by + 4, 10, 6, "#F7D3B5");
        rect(ctx, px + 4, by + 4, 1, 3, "#1E222D");
        rect(ctx, px + 13, by + 4, 1, 3, "#1E222D");
        // 银框眼镜（极强男主特征）
        if (dir === "down") {
          rect(ctx, px + 4, by + 6, 4, 2, "#334155");
          rect(ctx, px + 10, by + 6, 4, 2, "#334155");
          rect(ctx, px + 8, by + 6, 2, 1, "#64748B");
          rect(ctx, px + 5, by + 6, 2, 1, "#BAE6FD");
          rect(ctx, px + 11, by + 6, 2, 1, "#BAE6FD");
        } else if (dir === "left") {
          rect(ctx, px + 4, by + 6, 4, 2, "#334155");
          rect(ctx, px + 5, by + 6, 2, 1, "#BAE6FD");
        } else if (dir === "right") {
          rect(ctx, px + 10, by + 6, 4, 2, "#334155");
          rect(ctx, px + 11, by + 6, 2, 1, "#BAE6FD");
        }
      }

      // 宽肩上身（14px 宽 + 描边）
      rect(ctx, px + 2, by + 11, 14, 8, "#1A1624");
      rect(ctx, px + 3, by + 12, 12, 6, coat);

      if (outfit === "campus") {
        // 蓝白拼接校服 + 白色斜纹
        rect(ctx, px + 5, by + 12, 8, 5, coatHi);
        rect(ctx, px + 8, by + 12, 2, 6, "#1D4ED8");
        rect(ctx, px + 3, by + 14, 12, 1, "#60A5FA");
      } else if (outfit === "travel") {
        // 浅灰卫衣袖子 + 黑马甲 + 标志性 SONY 微单相机！
        rect(ctx, px + 1, by + 12, 2, 5, "#CBD5E1");
        rect(ctx, px + 15, by + 12, 2, 5, "#CBD5E1");
        rect(ctx, px + 6, by + 12, 6, 2, "#E5E7EB"); // 灰色卫衣领
        if (dir !== "up") {
          // 相机背带 + 黑色机身 + 金色镜头圈
          rect(ctx, px + 5, by + 12, 1, 4, "#0F172A");
          rect(ctx, px + 12, by + 12, 1, 4, "#0F172A");
          rect(ctx, px + 6, by + 14, 6, 4, "#0F172A");
          rect(ctx, px + 8, by + 15, 2, 2, "#F59E0B");
        }
      } else if (outfit === "wedding" && dir !== "up") {
        // 白衬衫 + 喜庆红领结/领带 + 玫瑰胸花
        rect(ctx, px + 7, by + 12, 4, 6, "#FFFFFF");
        rect(ctx, px + 7, by + 13, 4, 2, "#E11D48");
        rect(ctx, px + 8, by + 15, 2, 2, "#BE123C");
        rect(ctx, px + 11, by + 13, 2, 2, "#FB7185");
      } else {
        rect(ctx, px + 5, by + 12, 8, 5, coatHi);
      }

      // 手臂（非 travel 单独画）
      if (outfit !== "travel") {
        rect(ctx, px + 1, by + 12 + (step ? 1 : 0), 2, 5, coat);
        rect(ctx, px + 15, by + 12 + (step ? 0 : 1), 2, 5, coat);
      }

      // 修长裤腿 + 鞋子
      const lOff = step === 1 ? 1 : 0;
      const rOff = step === 1 ? 0 : 1;
      rect(ctx, px + 4, py + 15, 4, 5 - lOff, pants);
      rect(ctx, px + 10, py + 15, 4, 5 - rOff, pants);
      rect(ctx, px + 4, py + 20 - lOff, 4, 2, shoe);
      rect(ctx, px + 10, py + 20 - rOff, 4, 2, shoe);
    } else {
      // ===== 【女主 · 苏晴 / 苏晴】：明显娇小身高差（by = py - 1）、飘逸垂腰长卷发、精致裙装/羽绒服/大蝴蝶结婚纱 =====
      const by = py - 1 + bob;
      const hairSway = step === 1 ? 1 : 0;

      // 1. 飘逸长黑发背影与两侧长发（从头顶一直垂到腰下，带光泽高光！）
      rect(ctx, px + 2, by + 0, 14, 14, "#17141D");
      rect(ctx, px + 1 - hairSway, by + 5, 3, 10, "#17141D");
      rect(ctx, px + 14 + hairSway, by + 5, 3, 10, "#17141D");
      rect(ctx, px + 3, by - 1, 12, 3, "#17141D");
      // 头发柔顺高光条
      rect(ctx, px + 5, by + 0, 3, 1, "#4B4458");
      rect(ctx, px + 11, by + 0, 2, 1, "#4B4458");

      // 2. 专属头饰（每关都有超高辨识度！）
      if (outfit === "fuji") {
        // 富士山专属：棕白花纹针织毛线帽（照片7实拍同款！）
        rect(ctx, px + 3, by - 3, 12, 5, "#F8F5EE");
        rect(ctx, px + 3, by - 3, 12, 1, "#D6C5AD");
        rect(ctx, px + 4, by - 2, 10, 2, "#6D4C41");
        rect(ctx, px + 5, by - 2, 2, 1, "#F8F5EE");
        rect(ctx, px + 9, by - 2, 2, 1, "#F8F5EE");
        rect(ctx, px + 12, by - 2, 1, 1, "#F8F5EE");
      } else if (outfit === "wedding") {
        // 婚礼专属：超大纯白蝴蝶结 + 半透明长头纱（照片2、4实拍同款！）
        rect(ctx, px + 0, by + 2, 18, 14, "rgba(255,255,255,0.45)");
        rect(ctx, px + 2, by - 3, 5, 3, "#FFFFFF");
        rect(ctx, px + 11, by - 3, 5, 3, "#FFFFFF");
        rect(ctx, px + 7, by - 2, 4, 2, "#FFE4EC");
      } else if (outfit === "campus") {
        // 校园专属：红色小发卡
        rect(ctx, px + 12, by + 2, 2, 1, "#F43F5E");
      } else if (outfit === "travel") {
        // 旅行专属：温柔珍珠发夹
        rect(ctx, px + 12, by + 2, 2, 1, "#FEF08A");
      }

      // 3. 精致脸庞（八字刘海 + 亮晶晶大眼 + 粉嫩腮红 + 金耳环）
      if (dir === "up") {
        // 背面能看到完整垂腰长卷发！
        rect(ctx, px + 3, by + 3, 12, 12, "#17141D");
        rect(ctx, px + 5, by + 5, 2, 6, "#2D2638");
        rect(ctx, px + 11, by + 5, 2, 6, "#2D2638");
      } else {
        rect(ctx, px + 4, by + 3, 10, 7, "#FDE2CC");
        // 空气八字刘海
        rect(ctx, px + 4, by + 2, 3, 2, "#17141D");
        rect(ctx, px + 11, by + 2, 3, 2, "#17141D");
        if (dir === "down") {
          // 亮晶晶眼睛
          rect(ctx, px + 5, by + 5, 2, 2, "#17141D");
          rect(ctx, px + 11, by + 5, 2, 2, "#17141D");
          rect(ctx, px + 5, by + 5, 1, 1, "#FFFFFF");
          rect(ctx, px + 11, by + 5, 1, 1, "#FFFFFF");
          // 粉嫩腮红 + 金色耳环
          rect(ctx, px + 4, by + 7, 2, 1, "#FF8FA3");
          rect(ctx, px + 12, by + 7, 2, 1, "#FF8FA3");
          rect(ctx, px + 3, by + 7, 1, 2, "#FDE047");
          rect(ctx, px + 14, by + 7, 1, 2, "#FDE047");
        } else if (dir === "left") {
          rect(ctx, px + 5, by + 5, 2, 2, "#17141D");
          rect(ctx, px + 5, by + 5, 1, 1, "#FFFFFF");
          rect(ctx, px + 4, by + 7, 2, 1, "#FF8FA3");
        } else if (dir === "right") {
          rect(ctx, px + 11, by + 5, 2, 2, "#17141D");
          rect(ctx, px + 11, by + 5, 1, 1, "#FFFFFF");
          rect(ctx, px + 12, by + 7, 2, 1, "#FF8FA3");
        }
      }

      // 4. 四关专属高辨识度女装！
      if (outfit === "wedding") {
        // 第4关：超大蓬蓬纯白婚纱 + 蕾丝层叠裙摆 + 捧花 + 钻戒
        rect(ctx, px + 4, by + 10, 10, 4, "#FFFFFF");
        rect(ctx, px + 0, by + 14, 18, 7, "#FFFFFF");
        rect(ctx, px + 1, by + 16, 16, 1, "#FFE4EC");
        rect(ctx, px + 0, by + 19, 18, 2, "#FBCFE8");
        // 胸前垂下的两缕长发
        if (dir !== "up") {
          rect(ctx, px + 3, by + 9, 2, 4, "#17141D");
          rect(ctx, px + 13, by + 9, 2, 4, "#17141D");
          // 捧花 + 闪亮钻戒
          rect(ctx, px + 7, by + 12, 4, 3, "#FF7096");
          rect(ctx, px + 8, by + 11, 2, 2, "#FFF59D");
          rect(ctx, px + 5, by + 13, 2, 2, "#7DD3FC");
        }
      } else if (outfit === "campus") {
        // 第1关：学院风白衬衫 + 红领结 + 飘逸 A 字深蓝百褶裙 + 白袜小皮鞋！
        rect(ctx, px + 4, by + 10, 10, 4, "#FFFFFF");
        rect(ctx, px + 8, by + 11, 2, 2, "#E11D48"); // 红领结
        rect(ctx, px + 2, by + 11, 2, 3, "#FFFFFF");
        rect(ctx, px + 14, by + 11, 2, 3, "#FFFFFF");
        // A字百褶裙（外扩裙摆 + 褶皱线）
        rect(ctx, px + 2, by + 14, 14, 4, "#1E3A8A");
        rect(ctx, px + 4, by + 14, 1, 4, "#172554");
        rect(ctx, px + 8, by + 14, 1, 4, "#172554");
        rect(ctx, px + 12, by + 14, 1, 4, "#172554");
        rect(ctx, px + 2, by + 17, 14, 1, "#93C5FD"); // 裙边白条
        // 腿 + 白袜 + 小皮鞋
        rect(ctx, px + 5, py + 17, 2, 2, "#FDE2CC");
        rect(ctx, px + 11, py + 17, 2, 2, "#FDE2CC");
        rect(ctx, px + 5, py + 19, 2, 2, "#FFFFFF");
        rect(ctx, px + 11, py + 19, 2, 2, "#FFFFFF");
        rect(ctx, px + 5, py + 21, 3, 1, "#1E293B");
        rect(ctx, px + 10, py + 21, 3, 1, "#1E293B");
      } else if (outfit === "travel") {
        // 第2关：温柔旅行穿搭 —— 樱花粉针织开衫 + 白色内搭 + 飘逸米白长裙 + 精致棕色斜挎小包！
        rect(ctx, px + 3, by + 10, 12, 5, "#F9A8D4"); // 温柔粉针织开衫
        rect(ctx, px + 7, by + 10, 4, 5, "#FFFFFF"); // 白色内搭
        rect(ctx, px + 1, by + 11, 2, 4, "#F472B6");
        rect(ctx, px + 15, by + 11, 2, 4, "#F472B6");
        // 飘逸米白 A 字长裙
        rect(ctx, px + 2, by + 15, 14, 5, "#FFFBEB");
        rect(ctx, px + 2, by + 19, 14, 1, "#E7D7BE");
        // 棕色小斜挎包
        if (dir !== "up") {
          rect(ctx, px + 5, by + 11, 1, 4, "#92400E");
          rect(ctx, px + 11, by + 14, 3, 3, "#B45309");
          rect(ctx, px + 12, by + 15, 1, 1, "#FDE047");
        }
        // 小白鞋
        rect(ctx, px + 5, py + 20, 3, 2, "#FFFFFF");
        rect(ctx, px + 10, py + 20, 3, 2, "#FFFFFF");
      } else {
        // 第3关富士山：棕色围巾 + 立体蓬松纯白羽绒服 + 灰色阔腿裤 + 雪地靴
        rect(ctx, px + 4, by + 10, 10, 2, "#5D4037");
        rect(ctx, px + 2, by + 11, 14, 6, "#1A1624");
        rect(ctx, px + 3, by + 11, 12, 5, "#FFFFFF");
        rect(ctx, px + 3, by + 13, 12, 1, "#CBD5E1"); // 羽绒横格线

        if (pose === "photo") {
          rect(ctx, px + 1, by + 8, 2, 5, "#FFFFFF");
          rect(ctx, px + 15, by + 8, 2, 5, "#FFFFFF");
          rect(ctx, px + 7, by + 5, 4, 3, "#1E293B");
          rect(ctx, px + 8, by + 6, 2, 1, "#7DD3FC");
        } else if (pose === "surprised") {
          rect(ctx, px + 3, by + 9, 3, 4, "#FFFFFF");
          rect(ctx, px + 12, by + 9, 3, 4, "#FFFFFF");
          rect(ctx, px + 7, by + 8, 4, 2, "#FDE2CC");
        } else {
          rect(ctx, px + 1, by + 11, 2, 4, "#FFFFFF");
          rect(ctx, px + 15, by + 11, 2, 4, "#FFFFFF");
        }

        const lOff = step === 1 ? 1 : 0;
        const rOff = step === 1 ? 0 : 1;
        rect(ctx, px + 4, py + 16, 4, 4 - lOff, "#64748B");
        rect(ctx, px + 10, py + 16, 4, 4 - rOff, "#64748B");
        rect(ctx, px + 4, py + 20 - lOff, 4, 2, "#F8FAFC");
        rect(ctx, px + 10, py + 20 - rOff, 4, 2, "#F8FAFC");
      }
    }
  }

  // ===== GBA 精致环境建筑与道具（高细节贴图版） =====
  function drawTree(ctx, x, y, blossom = false) {
    // 柔和椭圆树影
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.fillRect(Math.round(x + 2), Math.round(y + 21), 18, 4);
    ctx.fillRect(Math.round(x + 4), Math.round(y + 20), 14, 6);

    // 立体树干与树皮纹理
    rect(ctx, x + 7, y + 14, 8, 9, "#5C3A21");
    rect(ctx, x + 8, y + 14, 5, 9, "#7B4F2C");
    rect(ctx, x + 10, y + 15, 2, 7, "#9C6B43");

    // 宝可梦绿宝石四层立体树冠（带描边、暗部、主色、受光高光）
    const outline = blossom ? "#9D4E6E" : "#1B4D2E";
    const c1 = blossom ? "#D9779B" : "#2D7A43";
    const c2 = blossom ? "#F9A8C6" : "#44A85B";
    const c3 = blossom ? "#FFD6E7" : "#78D672";
    const c4 = blossom ? "#FFF1F6" : "#A7EC9A";

    rect(ctx, x + 2, y + 4, 18, 12, outline);
    rect(ctx, x + 4, y + 1, 14, 15, outline);
    rect(ctx, x + 1, y + 6, 20, 9, outline);

    rect(ctx, x + 2, y + 6, 18, 8, c1);
    rect(ctx, x + 4, y + 2, 14, 12, c2);
    rect(ctx, x + 3, y + 5, 16, 7, c2);
    // 顶部受光团簇
    rect(ctx, x + 5, y + 3, 10, 5, c3);
    rect(ctx, x + 4, y + 6, 5, 3, c3);
    rect(ctx, x + 12, y + 6, 5, 3, c3);
    rect(ctx, x + 7, y + 3, 5, 2, c4);
    // 樱花树专属：树底掉落的粉色花瓣
    if (blossom) {
      rect(ctx, x + 2, y + 23, 2, 1, "#FBCFE8");
      rect(ctx, x + 16, y + 22, 2, 1, "#F9A8D4");
    }
  }

  function drawLampPost(ctx, x, y, warm = true) {
    rect(ctx, x + 2, y + 20, 6, 2, "rgba(0,0,0,0.22)");
    rect(ctx, x + 4, y + 5, 2, 16, "#334155");
    rect(ctx, x + 3, y + 19, 4, 2, "#1E293B");
    rect(ctx, x + 2, y + 1, 6, 5, "#1E293B");
    rect(ctx, x + 3, y + 2, 4, 3, warm ? "#FEF08A" : "#E0F2FE");
    if (warm) {
      ctx.fillStyle = "rgba(254, 240, 138, 0.22)";
      ctx.fillRect(Math.round(x - 3), Math.round(y - 3), 16, 14);
    }
  }

  function drawCampusBuilding(ctx, x, y, label = "男生宿舍", roofColor = "#C83E37", roofDark = "#8A2420") {
    // 建筑阴影
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.fillRect(Math.round(x + 3), Math.round(y + 42), 68, 5);

    // 立体斜瓦屋顶
    rect(ctx, x + 0, y + 2, 72, 14, "#1E293B");
    rect(ctx, x + 1, y + 3, 70, 11, roofColor);
    rect(ctx, x + 1, y + 12, 70, 3, roofDark);
    for (let i = 4; i < 68; i += 6) {
      rect(ctx, x + i, y + 4, 2, 8, "rgba(255,255,255,0.2)");
      rect(ctx, x + i + 3, y + 4, 1, 8, "rgba(0,0,0,0.14)");
    }

    // 暖白墙体 + 红砖地基
    rect(ctx, x + 2, y + 16, 68, 27, "#1E293B");
    rect(ctx, x + 3, y + 16, 66, 22, "#FAF5E8");
    rect(ctx, x + 3, y + 16, 66, 2, "#E2D9C5"); // 屋檐投影
    rect(ctx, x + 3, y + 37, 66, 5, "#B45309"); // 红砖基座
    for (let bx = 5; bx < 66; bx += 8) {
      rect(ctx, x + bx, y + 39, 4, 1, "#92400E");
    }

    // 门廊 + 双扇木门 + 台阶
    rect(ctx, x + 28, y + 25, 16, 17, "#451A03");
    rect(ctx, x + 29, y + 26, 6, 15, "#854D0E");
    rect(ctx, x + 37, y + 26, 6, 15, "#854D0E");
    rect(ctx, x + 34, y + 32, 1, 2, "#FDE047");
    rect(ctx, x + 37, y + 32, 1, 2, "#FDE047");
    rect(ctx, x + 26, y + 42, 20, 2, "#CBD5E1");

    // 两侧双层反光玻璃窗 + 窗台小花/空调外机
    [8, 50].forEach((wx) => {
      // 上窗
      rect(ctx, x + wx, y + 19, 14, 8, "#334155");
      rect(ctx, x + wx + 1, y + 20, 12, 6, "#7DD3FC");
      rect(ctx, x + wx + 2, y + 21, 3, 2, "#E0F2FE"); // 玻璃反光
      rect(ctx, x + wx + 7, y + 20, 1, 6, "#334155");
      // 下窗
      rect(ctx, x + wx, y + 29, 14, 7, "#334155");
      rect(ctx, x + wx + 1, y + 30, 12, 5, "#93C5FD");
      rect(ctx, x + wx + 2, y + 31, 3, 2, "#FFFFFF");
      rect(ctx, x + wx + 7, y + 30, 1, 5, "#334155");
    });

    // 校园牌匾
    rect(ctx, x + 16, y + 4, 40, 9, "#451A03");
    rect(ctx, x + 17, y + 5, 38, 7, "#FFFBEB");
    ctx.fillStyle = "#991B1B";
    ctx.font = "bold 6.5px 'Microsoft YaHei', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x + 36, y + 11);
    ctx.textAlign = "left";
  }

  // ===== 第 1 关背景：画师级春日青春校园（男生宿舍 + 教学楼 + 动态飘花微光） =====
  function drawCampusBackdrop(ctx, t) {
    if (ch1BgImg.complete && ch1BgImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(ch1BgImg, 0, 0, 240, 160);
      ctx.imageSmoothingEnabled = false;

      // 宿舍楼牌「男生宿舍」：精准贴合左上宿舍楼顶横匾位置
      rect(ctx, 51, 13, 28, 9, "#5C3D2E");
      rect(ctx, 52, 14, 26, 7, "#FFF8E7");
      ctx.fillStyle = "#8C2D19";
      ctx.font = "bold 6px 'Microsoft YaHei', sans-serif";
      ctx.fillText("男生宿舍", 53, 19.5);

      // 教学楼牌「高二同班」：贴合右侧教学楼门楣上方
      rect(ctx, 162, 51, 28, 8, "#334155");
      rect(ctx, 163, 52, 26, 6, "#EFF6FF");
      ctx.fillStyle = "#1E40AF";
      ctx.font = "bold 5.5px 'Microsoft YaHei', sans-serif";
      ctx.fillText("高二同班", 164, 57);

      // 午后温柔阳光微尘 + 春日樱花树飘落的细碎花瓣
      for (let i = 0; i < 8; i++) {
        const dx = (i * 33 + Math.floor(t / 65)) % 240;
        const dy = 24 + ((i * 19 + Math.floor(Math.sin(t / 850 + i) * 6)) % 108);
        ctx.fillStyle = i % 2 === 0 ? "rgba(255, 252, 220, 0.65)" : "rgba(255, 196, 214, 0.85)";
        ctx.fillRect(dx, dy, 2, 2);
      }
      return;
    }

    // 兜底绘制
    rect(ctx, 0, 0, 240, 160, "#5CC258");
  }

  // ===== 第 2 关背景：画师级橘子海落日 + 樱花海滨观景大道（动态海面金光 + 暖光路灯 + 海鸥） =====
  function drawTravelCoastBackdrop(ctx, t) {
    if (ch2BgImg.complete && ch2BgImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(ch2BgImg, 0, 0, 240, 160);
      ctx.imageSmoothingEnabled = false;

      // 1. 落日海面动态金色碎光闪烁
      for (let i = 0; i < 14; i++) {
        const phase = (Math.sin(t / 260 + i * 1.3) + 1) / 2;
        if (phase > 0.45) {
          const sx = 128 + ((i * 17) % 52) - 18;
          const sy = 37 + (i % 5) * 3;
          ctx.fillStyle = `rgba(255, 248, 196, ${(0.35 + phase * 0.5).toFixed(2)})`;
          ctx.fillRect(sx, sy, 3 + (i % 2), 1);
        }
      }

      // 2. 晚霞天际缓缓飞过的小海鸥
      const gx = (Math.floor(t / 70) % 264) - 12;
      const flap = Math.floor(t / 280) % 2;
      rect(ctx, gx, 14 + flap, 2, 1, "#FFFBEB");
      rect(ctx, gx + 2, 15, 2, 1, "#FFFBEB");
      rect(ctx, gx + 4, 14 + flap, 2, 1, "#FFFBEB");

      // 3. 海滨复古路灯呼吸暖光光晕
      const lampPulse = (Math.sin(t / 340) + 1) / 2;
      const lamps = [
        [25, 74], [87, 74], [156, 74], [216, 74],
        [27, 118], [67, 118], [169, 118], [216, 118]
      ];
      lamps.forEach(([lx, ly], idx) => {
        const a = (0.16 + ((idx % 2 === 0 ? lampPulse : 1 - lampPulse) * 0.16)).toFixed(2);
        ctx.fillStyle = `rgba(255, 232, 140, ${a})`;
        ctx.fillRect(lx - 4, ly - 4, 8, 8);
      });
      return;
    }

    // 兜底绘制
    rect(ctx, 0, 0, 240, 160, "#6BC765");
  }

  // ===== 第 1 关醒目彩蛋：经典红白发光精灵球（童年时光胶囊） =====
  function drawTimeCapsule(ctx, x, y) {
    const now = Date.now();
    const pulse = (Math.sin(now / 260) + 1) / 2;
    const bounce = Math.round(Math.sin(now / 260) * 1.5);

    // 1. 柔和暖白微光 + 几颗精致闪烁小白星（清新可爱不刺眼）
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.16 + pulse * 0.16).toFixed(2)})`;
    ctx.fillRect(Math.round(x - 2), Math.round(y), 20, 16);

    const s1y = Math.round(y - 3 - ((now / 130) % 5));
    const s2y = Math.round(y + 2 - (((now / 130) + 2.5) % 5));
    rect(ctx, x - 3, s1y, 2, 2, "#FFFFFF");
    rect(ctx, x + 17, s2y, 2, 2, "#FEF08A");

    // 2. 顶部清新白底气泡「童年」（与宝可梦对话框统一风格）
    const ay = Math.round(y - 15 + bounce);
    rect(ctx, x + 0, ay, 16, 9, "#334155");
    rect(ctx, x + 1, ay + 1, 14, 7, "#FFFFFF");
    ctx.fillStyle = "#1E40AF";
    ctx.font = "bold 6.5px 'Microsoft YaHei', sans-serif";
    ctx.fillText("童年", x + 2, ay + 7);
    rect(ctx, x + 6, ay + 9, 4, 1, "#334155");
    rect(ctx, x + 7, ay + 10, 2, 1, "#FFFFFF");

    // 3. 16x16 经典大号红白宝可梦精灵球
    const by = y + (bounce > 0 ? 1 : 0);
    rect(ctx, x + 2, y + 15, 12, 3, "rgba(0,0,0,0.26)");
    rect(ctx, x + 3, by + 0, 10, 16, "#1E293B");
    rect(ctx, x + 1, by + 2, 14, 12, "#1E293B");
    rect(ctx, x + 0, by + 4, 16, 8, "#1E293B");
    rect(ctx, x + 3, by + 1, 10, 6, "#DC2626");
    rect(ctx, x + 1, by + 3, 14, 4, "#EF4444");
    rect(ctx, x + 3, by + 2, 3, 2, "#FCA5A5");
    rect(ctx, x + 4, by + 2, 1, 1, "#FFFFFF");
    rect(ctx, x + 3, by + 9, 10, 6, "#E2E8F0");
    rect(ctx, x + 1, by + 9, 14, 4, "#FFFFFF");
    rect(ctx, x + 1, by + 7, 14, 2, "#1E293B");
    rect(ctx, x + 5, by + 5, 6, 6, "#1E293B");
    rect(ctx, x + 6, by + 6, 4, 4, "#FFFFFF");
    rect(ctx, x + 7, by + 7, 2, 2, pulse > 0.5 ? "#38BDF8" : "#FFFFFF");
  }

  function drawSignpost(ctx, x, y) {
    rect(ctx, x + 4, y + 14, 8, 2, "rgba(0,0,0,0.25)");
    rect(ctx, x + 7, y + 9, 2, 6, "#6D4C41");
    rect(ctx, x + 2, y + 2, 12, 8, "#A16B43");
    rect(ctx, x + 3, y + 3, 10, 6, "#D7A474");
    rect(ctx, x + 4, y + 5, 8, 1, "#795548");
    rect(ctx, x + 4, y + 7, 6, 1, "#795548");
  }

  function drawChest(ctx, x, y, opened = false) {
    const now = Date.now();
    const pulse = (Math.sin(now / 260) + 1) / 2; // 0 ~ 1 呼吸脉冲

    // 未打开时：醒目金色发光光晕 + 旋转闪烁星芒 + 上方跳动金色指引箭头，绝对不会被略过！
    if (!opened) {
      // 柔和呼吸金光光圈
      ctx.fillStyle = `rgba(255, 224, 102, ${(0.18 + pulse * 0.22).toFixed(2)})`;
      ctx.fillRect(Math.round(x - 4), Math.round(y - 1), 24, 19);
      ctx.fillStyle = `rgba(255, 245, 157, ${(0.22 + pulse * 0.25).toFixed(2)})`;
      ctx.fillRect(Math.round(x - 1), Math.round(y + 2), 18, 13);

      // 飘浮闪烁星芒粒子
      const s1y = Math.round(y - 3 - ((now / 120) % 6));
      const s2y = Math.round(y + 1 - (((now / 120) + 3) % 6));
      rect(ctx, x - 2, s1y, 2, 2, "#FFF59D");
      rect(ctx, x + 15, s2y, 2, 2, "#FFFFFF");
      if (Math.floor(now / 240) % 2 === 0) {
        rect(ctx, x + 7, y - 4, 2, 2, "#FFFFFF");
        rect(ctx, x + 6, y - 3, 4, 1, "#FEF08A");
      }

      // 顶部跳动金色小气泡（提示点这里开宝箱）
      const bob = Math.round(Math.sin(now / 220) * 2);
      const ay = Math.round(y - 14 + bob);
      rect(ctx, x + 2, ay, 12, 8, "#1E293B");
      rect(ctx, x + 3, ay + 1, 10, 6, "#FEF08A");
      ctx.fillStyle = "#B45309";
      ctx.font = "bold 6px 'Microsoft YaHei', sans-serif";
      ctx.fillText("照片", x + 3, ay + 6);
      // 向下小三角
      rect(ctx, x + 6, ay + 8, 4, 1, "#1E293B");
      rect(ctx, x + 7, ay + 9, 2, 1, "#FEF08A");
    }

    // 宝箱本体
    rect(ctx, x + 2, y + 13, 12, 3, "rgba(0,0,0,0.28)");
    rect(ctx, x + 1, y + 4, 14, 11, "#1A1624");
    rect(ctx, x + 2, y + 5, 12, 9, "#8D4E2A");
    rect(ctx, x + 3, y + 6, 10, 7, opened ? "#5D331B" : "#D97706");
    rect(ctx, x + 2, y + 8, 12, 2, "#FDE047");
    rect(ctx, x + 7, y + 8, 2, 3, "#FFFFFF");
  }

  function drawFlower(ctx, x, y, t) {
    const sway = Math.floor(t / 400 + x) % 2;
    rect(ctx, x + 2, y + 4, 2, 3, "#388E3C");
    rect(ctx, x + 1 + sway, y + 1, 4, 4, (x + y) % 2 === 0 ? "#FF7096" : "#FFF176");
    rect(ctx, x + 2 + sway, y + 2, 2, 2, "#FFFFFF");
  }

  function drawBubble(ctx, x, y, kind = "alert") {
    const bx = Math.round(x + 2);
    const by = Math.round(y - 19);
    rect(ctx, bx + 1, by, 12, 12, "#1E222D");
    rect(ctx, bx, by + 1, 14, 10, "#1E222D");
    rect(ctx, bx + 1, by + 1, 12, 10, kind === "angry" ? "#FEE2E2" : "#FFFFFF");
    rect(ctx, bx + 5, by + 12, 4, 2, "#1E222D");
    rect(ctx, bx + 6, by + 11, 2, 2, kind === "angry" ? "#FEE2E2" : "#FFFFFF");

    if (kind === "alert") {
      rect(ctx, bx + 6, by + 2, 2, 5, "#E53935");
      rect(ctx, bx + 6, by + 8, 2, 2, "#E53935");
    } else if (kind === "heart") {
      rect(ctx, bx + 4, by + 3, 2, 2, "#FF4081");
      rect(ctx, bx + 8, by + 3, 2, 2, "#FF4081");
      rect(ctx, bx + 3, by + 4, 8, 3, "#FF4081");
      rect(ctx, bx + 4, by + 7, 6, 1, "#FF4081");
      rect(ctx, bx + 5, by + 8, 4, 1, "#FF4081");
      rect(ctx, bx + 6, by + 9, 2, 1, "#FF4081");
    } else if (kind === "angry") {
      const c = "#DC2626";
      rect(ctx, bx + 3, by + 3, 2, 1, c);
      rect(ctx, bx + 4, by + 4, 1, 2, c);
      rect(ctx, bx + 9, by + 3, 2, 1, c);
      rect(ctx, bx + 9, by + 4, 1, 2, c);
      rect(ctx, bx + 3, by + 8, 2, 1, c);
      rect(ctx, bx + 4, by + 7, 1, 1, c);
      rect(ctx, bx + 9, by + 8, 2, 1, c);
      rect(ctx, bx + 9, by + 7, 1, 1, c);
    }
  }

  // ===== 第 3 关 & 封面：画师级富士山河口湖清晨全景（动态湖面晨光闪烁） =====
  function drawMountFujiBackdrop(ctx, t) {
    if (ch3BgImg.complete && ch3BgImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(ch3BgImg, 0, 0, 240, 160);
      ctx.imageSmoothingEnabled = false;

      // 镜面湖水晨光碎波微闪（保留画师级倒影，叠加柔和动态水光）
      for (let i = 0; i < 16; i++) {
        const phase = (Math.sin(t / 300 + i * 1.15) + 1) / 2;
        if (phase > 0.48) {
          const wx = 18 + ((i * 29 + Math.floor(t / 110)) % 204);
          const wy = 83 + (i % 6) * 5;
          ctx.fillStyle = `rgba(255, 250, 232, ${(0.28 + phase * 0.42).toFixed(2)})`;
          ctx.fillRect(wx, wy, 4 + (i % 3) * 2, 1);
        }
      }
      return;
    }

    // 兜底绘制
    rect(ctx, 0, 0, 240, 160, "#84BDF9");
  }

  // ===== 第 4 关：星空礼宴 · 一楼银杏厅（高精像素画师级殿堂背景 + 动态微光点缀） =====
  function drawWeddingHallBackdrop(ctx, t) {
    if (hallBgImg.complete && hallBgImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(hallBgImg, 0, 0, 240, 160);
      ctx.imageSmoothingEnabled = false;

      // 吊灯与花门暖光微闪点缀（让静态高精像素画活起来！）
      const glow = (Math.sin(t / 320) + 1) / 2;
      [[42, 22], [198, 22], [110, 32], [130, 32]].forEach(([gx, gy], idx) => {
        const a = (0.14 + ((idx % 2 === 0 ? glow : 1 - glow) * 0.2)).toFixed(2);
        ctx.fillStyle = `rgba(255, 245, 180, ${a})`;
        ctx.fillRect(gx - 5, gy - 4, 10, 8);
      });

      // 左下角精美喜糖礼物台：柔和呼吸金光光晕 + 上升星芒粒子 + 精致跳动金三角指引（雅致又绝不会漏！）
      const pulse = (Math.sin(t / 280) + 1) / 2;
      const gx = 30;
      const gy = 134;
      ctx.save();
      const aura = ctx.createRadialGradient(gx, gy, 2, gx, gy, 24);
      aura.addColorStop(0, `rgba(255, 238, 130, ${(0.38 + pulse * 0.28).toFixed(2)})`);
      aura.addColorStop(0.55, `rgba(250, 204, 21, ${(0.18 + pulse * 0.16).toFixed(2)})`);
      aura.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(gx, gy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4 颗错落漂浮闪烁的精致四角星芒（外层暖金 + 中心纯白高光）
      const starSeeds = [
        { x: 16, baseY: 132, phase: 0 },
        { x: 25, baseY: 126, phase: 1.4 },
        { x: 37, baseY: 128, phase: 2.8 },
        { x: 45, baseY: 134, phase: 4.1 }
      ];
      starSeeds.forEach((s) => {
        const cyc = ((t / 950) + s.phase) % 1;
        const sy = Math.round(s.baseY - cyc * 10);
        const big = Math.sin(cyc * Math.PI) > 0.45;
        if (big) {
          rect(ctx, s.x - 3, sy, 7, 1, "#F59E0B");
          rect(ctx, s.x, sy - 3, 1, 7, "#F59E0B");
          rect(ctx, s.x - 2, sy, 5, 1, "#FEF08A");
          rect(ctx, s.x, sy - 2, 1, 5, "#FEF08A");
          rect(ctx, s.x, sy, 1, 1, "#FFFFFF");
        } else {
          rect(ctx, s.x - 1, sy, 3, 1, "#FEF08A");
          rect(ctx, s.x, sy - 1, 1, 3, "#FEF08A");
          rect(ctx, s.x, sy, 1, 1, "#FFFFFF");
        }
      });

      // 上方一枚小巧精致的跳动金红小菱形指针（RPG 经典可交互提示，一眼看见！）
      const ptrY = 113 + Math.round(Math.sin(t / 240) * 2);
      rect(ctx, gx - 3, ptrY, 7, 2, "#7C2D12");
      rect(ctx, gx - 2, ptrY + 2, 5, 2, "#7C2D12");
      rect(ctx, gx - 1, ptrY + 4, 3, 2, "#7C2D12");
      rect(ctx, gx, ptrY + 6, 1, 1, "#7C2D12");
      rect(ctx, gx - 2, ptrY + 1, 5, 1, "#FDE047");
      rect(ctx, gx - 1, ptrY + 2, 3, 2, "#FACC15");
      rect(ctx, gx, ptrY + 4, 1, 1, "#FFFFFF");
      return;
    }

    // 兜底绘制
    rect(ctx, 0, 0, 240, 160, "#FFF8F0");
  }

  // ===== 新增第 2 关：朝暮相伴（超精绘金秋大学喷泉广场 + 喷泉水花 + 暖光路灯 + 银杏飘落） =====
  function drawUniversityBackdrop(ctx, t) {
    if (chUniBgImg.complete && chUniBgImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(chUniBgImg, 0, 0, 240, 160);
      ctx.imageSmoothingEnabled = false;

      // 左侧复古路灯暖金光晕
      const lamp = (Math.sin(t / 340) + 1) / 2;
      ctx.fillStyle = `rgba(255, 232, 138, ${(0.22 + lamp * 0.16).toFixed(2)})`;
      ctx.fillRect(45, 43, 10, 10);

      // 中央三层喷泉动态水花闪烁
      const sp = Math.floor(t / 170) % 2;
      rect(ctx, 118, 52 + sp, 4, 2, "rgba(255,255,255,0.88)");
      rect(ctx, 112, 62 - sp, 2, 2, "rgba(224,242,254,0.82)");
      rect(ctx, 126, 62 + sp, 2, 2, "rgba(224,242,254,0.82)");

      // 飘落的金黄银杏叶
      for (let i = 0; i < 10; i++) {
        const lx = (i * 27 + Math.floor(t / 58)) % 240;
        const ly = 16 + ((i * 23 + Math.floor(t / 46)) % 130);
        rect(ctx, lx, ly, 3, 2, i % 2 === 0 ? "#FACC15" : "#F59E0B");
        rect(ctx, lx + 1, ly + 1, 1, 1, "#FEF08A");
      }
      return;
    }
    rect(ctx, 0, 0, 240, 160, "#E5E7EB");
  }

  // 通用精致 RPG 呼吸金光 + 飘浮星芒 + 跳动金三角指引（替代粗糙手画方块道具！）
  function drawRefinedHotspot(ctx, gx, gy, ptrTopY, t) {
    const pulse = (Math.sin(t / 280) + 1) / 2;
    ctx.save();
    const aura = ctx.createRadialGradient(gx, gy, 2, gx, gy, 18);
    aura.addColorStop(0, `rgba(255, 240, 140, ${(0.34 + pulse * 0.24).toFixed(2)})`);
    aura.addColorStop(0.6, `rgba(250, 204, 21, ${(0.14 + pulse * 0.14).toFixed(2)})`);
    aura.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(gx, gy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2 颗细腻上升白金星芒
    for (let i = 0; i < 2; i++) {
      const cyc = ((t / 920) + i * 0.5) % 1;
      const sx = gx + (i === 0 ? -7 : 7);
      const sy = Math.round(gy - 2 - cyc * 9);
      rect(ctx, sx - 1, sy, 3, 1, "#FEF08A");
      rect(ctx, sx, sy - 1, 1, 3, "#FEF08A");
      rect(ctx, sx, sy, 1, 1, "#FFFFFF");
    }

    // 跳动暖金小指针
    const py = ptrTopY + Math.round(Math.sin(t / 240) * 2);
    rect(ctx, gx - 3, py, 7, 2, "#7C2D12");
    rect(ctx, gx - 2, py + 2, 5, 2, "#7C2D12");
    rect(ctx, gx - 1, py + 4, 3, 2, "#7C2D12");
    rect(ctx, gx - 2, py + 1, 5, 1, "#FDE047");
    rect(ctx, gx - 1, py + 2, 3, 2, "#FACC15");
    rect(ctx, gx, py + 4, 1, 1, "#FFFFFF");
  }

  // 第 2 关：给画师精绘的「考场等候长椅」「蓝白格子毕业编织袋」「银杏爱心」叠加细腻光影指引
  function drawUniProps(ctx, t) {
    drawRefinedHotspot(ctx, 40, 76, 56, t);   // 左侧考场等候长椅
    drawRefinedHotspot(ctx, 101, 93, 74, t);  // 喷泉旁蓝白格子毕业编织袋

    // 右下角银杏叶大爱心上的温柔金光微闪
    const sp = Math.floor(t / 280) % 3;
    const pts = [[174, 114], [192, 115], [183, 128]];
    const [sx, sy] = pts[sp];
    rect(ctx, sx - 1, sy, 3, 1, "#FEF08A");
    rect(ctx, sx, sy - 1, 1, 3, "#FEF08A");
    rect(ctx, sx, sy, 1, 1, "#FFFFFF");
  }

  // ===== 新增第 5 关：良缘初定（超精绘酒红烫金牡丹订婚客厅 + 暖灯与星光灯串微闪） =====
  function drawEngagementBackdrop(ctx, t) {
    if (chEngBgImg.complete && chEngBgImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(chEngBgImg, 0, 0, 240, 160);
      ctx.imageSmoothingEnabled = false;

      // 壁灯与灯笼暖金烛光呼吸微闪
      const glow = (Math.sin(t / 300) + 1) / 2;
      [[6, 28], [80, 28], [107, 22], [133, 22], [160, 28], [234, 28]].forEach(([lx, ly], idx) => {
        const a = (0.15 + ((idx % 2 === 0 ? glow : 1 - glow) * 0.22)).toFixed(2);
        ctx.fillStyle = `rgba(255, 232, 148, ${a})`;
        ctx.fillRect(lx - 5, ly - 5, 10, 10);
      });
      return;
    }
    rect(ctx, 0, 0, 240, 160, "#7F1D1D");
  }

  // 第 5 关：给画师精绘的「红丝绒订婚手账桌」与「红玫瑰木质迎宾画架」叠加精致光影指引 + 迎宾牌迷你红囍
  function drawEngagementProps(ctx, t) {
    drawRefinedHotspot(ctx, 54, 72, 52, t);   // 左侧甜品台翻开的订婚全案手账
    drawRefinedHotspot(ctx, 120, 62, 37, t);  // 中央玫瑰木质迎宾画架

    // 在画师精绘的米白迎宾牌正中点缀一枚精致柔和的迷你「囍」红印
    ctx.fillStyle = "rgba(185, 28, 28, 0.85)";
    ctx.font = "bold 7.5px 'Microsoft YaHei', serif";
    ctx.textAlign = "center";
    ctx.fillText("囍", 120, 64);
    ctx.textAlign = "left";
  }

  function drawDialogueBox(ctx, text, showArrow = true, t = 0) {
    rect(ctx, 4, 114, 232, 42, "#243042");
    rect(ctx, 6, 116, 228, 38, "#70A8D8");
    rect(ctx, 8, 118, 224, 34, "#FFFFFF");

    ctx.fillStyle = "#222630";
    ctx.font = "10px 'Microsoft YaHei', 'PingFang SC', sans-serif";
    const maxW = 204;
    const lines = [];
    let current = "";
    for (const ch of text) {
      if (ctx.measureText(current + ch).width > maxW) {
        lines.push(current);
        current = ch;
      } else {
        current += ch;
      }
    }
    if (current) lines.push(current);

    lines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, 14, 132 + idx * 14);
    });

    if (showArrow) {
      const bounce = Math.floor(t / 280) % 2;
      const ax = 220;
      const ay = 143 + bounce;
      rect(ctx, ax, ay, 7, 1, "#E53935");
      rect(ctx, ax + 1, ay + 1, 5, 1, "#E53935");
      rect(ctx, ax + 2, ay + 2, 3, 1, "#E53935");
      rect(ctx, ax + 3, ay + 3, 1, 1, "#E53935");
    }
  }

  function drawLocationBanner(ctx, badge, title) {
    const label = `${badge} · ${title}`;
    ctx.font = "bold 7.5px 'Microsoft YaHei', sans-serif";
    const boxW = Math.min(232, Math.max(150, Math.ceil(ctx.measureText(label).width) + 18));
    rect(ctx, 4, 4, boxW, 16, "rgba(24, 34, 52, 0.88)");
    rect(ctx, 5, 5, boxW - 2, 14, "rgba(255, 255, 255, 0.94)");
    rect(ctx, 5, 5, 4, 14, "#E53935");
    ctx.fillStyle = "#1E293B";
    ctx.fillText(label, 12, 14);
  }

  // ===== 经典 GBA 火红/绿宝石回合制求婚对战 UI（精修高还原版） =====
  function drawPokemonBattle(ctx, battle, t) {
    // 1. 清新富士山湖畔对战背景
    const sky = ["#5BA3F5", "#76B6F8", "#97CBFB", "#BDE0FE", "#E2F2FF"];
    for (let i = 0; i < sky.length; i++) rect(ctx, 0, i * 10, 240, 11, sky[i]);
    // 远景富士山与湖面
    for (let r = 0; r < 22; r++) {
      const w = Math.round(42 - r * 1.6);
      rect(ctx, 118 - w, 52 - r, w * 2, 1, r > 13 ? "#FFFFFF" : "#56709C");
      if (r <= 13) rect(ctx, 118 + Math.round(w * 0.2), 52 - r, Math.round(w * 0.8), 1, "#6C87B5");
    }
    rect(ctx, 0, 52, 240, 20, "#9EC4E8");
    rect(ctx, 0, 72, 240, 42, "#D8F0D2");
    rect(ctx, 0, 72, 240, 2, "#B3DCAA");

    // 2. 经典 GBA 火红版立体椭圆对战站台（带外缘深色厚边）
    // 敌方站台（右上）
    rect(ctx, 134, 52, 92, 14, "#6EA863");
    rect(ctx, 140, 49, 80, 20, "#6EA863");
    rect(ctx, 136, 51, 88, 12, "#A8E092");
    rect(ctx, 142, 48, 76, 18, "#C2F0AD");
    rect(ctx, 148, 51, 64, 10, "#D8F8C6");

    // 我方站台（左下）
    rect(ctx, 10, 96, 102, 16, "#6EA863");
    rect(ctx, 18, 93, 86, 20, "#6EA863");
    rect(ctx, 12, 95, 98, 14, "#A8E092");
    rect(ctx, 20, 92, 82, 18, "#C2F0AD");

    // 3. 敌方「野生的求婚紧张感」可爱像素小幽灵 / 被收服后的精致爱心精灵球
    const shake = battle.enemyShake > 0 ? (Math.floor(t / 35) % 2 === 0 ? -3 : 3) : 0;
    const hitFlash = battle.enemyShake > 0 && Math.floor(t / 60) % 2 === 0;

    if (battle.captured) {
      // 精致高光爱心精灵球 + 顶部三颗收服成功金星！
      const bx = 171;
      const tilt = battle.ballShake > 0 ? Math.round(Math.sin(t / 45) * 3) : 0;
      const by = 42;
      // 球底阴影
      rect(ctx, bx + 2, by + 15, 14, 3, "rgba(0,0,0,0.22)");
      // 球体轮廓
      rect(ctx, bx + 2 + tilt, by, 14, 16, "#1E293B");
      rect(ctx, bx + tilt, by + 2, 18, 12, "#1E293B");
      // 上红下白
      rect(ctx, bx + 2 + tilt, by + 1, 14, 7, "#E11D48");
      rect(ctx, bx + 1 + tilt, by + 2, 16, 6, "#F43F5E");
      rect(ctx, bx + 3 + tilt, by + 2, 4, 2, "#FDA4AF"); // 球面高光
      rect(ctx, bx + 2 + tilt, by + 9, 14, 6, "#F8FAFC");
      rect(ctx, bx + 1 + tilt, by + 9, 16, 5, "#FFFFFF");
      // 中缝黑带 + 按钮
      rect(ctx, bx + 1 + tilt, by + 7, 16, 2, "#1E293B");
      rect(ctx, bx + 6 + tilt, by + 5, 6, 6, "#1E293B");
      rect(ctx, bx + 7 + tilt, by + 6, 4, 4, "#FFFFFF");
      rect(ctx, bx + 8 + tilt, by + 7, 2, 2, "#FF4081"); // 爱心粉按钮

      // 收服成功三颗闪烁金星 ✨✨✨
      const starBob = Math.floor(t / 220) % 2;
      [[bx - 6, by - 4 - starBob], [bx + 7, by - 9 + starBob], [bx + 20, by - 4 - starBob]].forEach(([sx, sy]) => {
        rect(ctx, sx, sy, 3, 3, "#FACC15");
        rect(ctx, sx + 1, sy - 1, 1, 5, "#FEF08A");
        rect(ctx, sx - 1, sy + 1, 5, 1, "#FEF08A");
      });
    } else if (battle.enemyHp > 0 && !hitFlash) {
      // 圆润可爱的「求婚紧张感」心跳小幽灵
      const bob = Math.round(Math.sin(t / 200) * 2);
      const ex = 166 + shake;
      const ey = 23 + bob;
      // 投影
      rect(ctx, ex + 4, 55, 18, 3, "rgba(0,0,0,0.18)");
      // 圆润外轮廓
      rect(ctx, ex + 4, ey, 18, 22, "#1E293B");
      rect(ctx, ex + 2, ey + 2, 22, 18, "#1E293B");
      rect(ctx, ex + 1, ey + 5, 24, 14, "#1E293B");
      // 淡紫渐变身体
      rect(ctx, ex + 4, ey + 2, 18, 18, "#818CF8");
      rect(ctx, ex + 3, ey + 4, 20, 14, "#A5B4FC");
      rect(ctx, ex + 5, ey + 3, 12, 4, "#C7D2FE"); // 顶部高光
      // 底部波浪小脚
      rect(ctx, ex + 3, ey + 19, 4, 3, "#818CF8");
      rect(ctx, ex + 11, ey + 19, 4, 3, "#818CF8");
      rect(ctx, ex + 19, ey + 19, 4, 3, "#818CF8");
      // 慌张大眼 + 汗滴 + 抖动小嘴
      rect(ctx, ex + 6, ey + 8, 4, 5, "#FFFFFF");
      rect(ctx, ex + 15, ey + 8, 4, 5, "#FFFFFF");
      rect(ctx, ex + 7, ey + 10, 2, 2, "#1E293B");
      rect(ctx, ex + 16, ey + 10, 2, 2, "#1E293B");
      rect(ctx, ex + 10, ey + 15, 5, 2, "#312E81");
      // 紧张冷汗滴 + 红色心跳小符号
      rect(ctx, ex + 22, ey + 2, 2, 4, "#38BDF8");
      rect(ctx, ex + 23, ey + 5, 1, 1, "#E0F2FE");
      if (Math.floor(t / 240) % 2 === 0) {
        rect(ctx, ex - 4, ey + 3, 3, 3, "#F43F5E");
      }
    }

    // 攻击命中特效（单膝跪地爱心光波 / 钻戒金色星芒！）
    if (battle.enemyShake > 6) {
      const fx = 176;
      const fy = 36;
      const col = battle.step === 2 ? "#FEF08A" : "#FF80AB";
      rect(ctx, fx - 14, fy, 28, 2, col);
      rect(ctx, fx, fy - 14, 2, 28, col);
      rect(ctx, fx - 8, fy - 8, 16, 16, "rgba(255,255,255,0.45)");
    }

    // 4. 我方林小满背影（更大一点更有 GBA 主角压迫感！）
    const groomSheet = lpcSheets.groom_casual;
    if (groomSheet && groomSheet.complete && groomSheet.naturalWidth > 0) {
      drawLpcSprite(ctx, groomSheet, 50, 82, "up", 0, 0.72, 0);
    } else {
      drawCharacter(ctx, 50, 78, { role: "groom", dir: "up", outfit: "fuji", frame: 0 });
    }

    // 5. 敌方经典 GBA 火红版血条框（左上角）
    rect(ctx, 6, 7, 114, 30, "#243042");
    rect(ctx, 8, 9, 110, 26, "#FFFDF5");
    rect(ctx, 8, 33, 110, 2, "#CBD5E1");
    rect(ctx, 116, 12, 2, 25, "#64748B");
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 7.5px 'Microsoft YaHei', sans-serif";
    ctx.fillText("求婚紧张感", 12, 19);
    ctx.fillStyle = "#DC2626";
    ctx.font = "bold 7px monospace";
    ctx.fillText("Lv99", 92, 19);
    // HP 胶囊槽
    rect(ctx, 12, 23, 102, 7, "#243042");
    rect(ctx, 13, 24, 13, 5, "#F59E0B");
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 5px monospace";
    ctx.fillText("HP", 15, 28);
    rect(ctx, 27, 24, 86, 5, "#334155");
    const ePct = Math.max(0, Math.min(1, battle.enemyHp / 100));
    const eCol = ePct > 0.5 ? "#22C55E" : ePct > 0.2 ? "#FACC15" : "#EF4444";
    rect(ctx, 28, 25, Math.round(84 * ePct), 3, eCol);

    // 6. 我方经典 GBA 火红版血条框（右下角，带 HP 数值 + 蓝色 EXP 经验条！）
    rect(ctx, 120, 72, 116, 38, "#243042");
    rect(ctx, 122, 74, 112, 34, "#FFFDF5");
    rect(ctx, 122, 106, 112, 2, "#CBD5E1");
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 7.5px 'Microsoft YaHei', sans-serif";
    ctx.fillText("林小满 ♂", 127, 84);
    ctx.fillStyle = "#2563EB";
    ctx.font = "bold 7px monospace";
    ctx.fillText("Lv26", 206, 84);
    // HP 胶囊槽
    rect(ctx, 127, 87, 102, 7, "#243042");
    rect(ctx, 128, 88, 13, 5, "#F59E0B");
    ctx.fillStyle = "#1E293B";
    ctx.font = "bold 5px monospace";
    ctx.fillText("HP", 130, 92);
    rect(ctx, 142, 88, 86, 5, "#334155");
    rect(ctx, 143, 89, 84, 3, "#22C55E");
    // HP 数值 + 蓝色 EXP 浪漫值经验条
    ctx.fillStyle = "#334155";
    ctx.font = "bold 6.5px monospace";
    ctx.fillText("999/999", 184, 101);
    rect(ctx, 127, 103, 102, 3, "#334155");
    rect(ctx, 128, 104, 100, 1, "#38BDF8");

    // 7. 底部经典宝可梦火红版深青像素对战文字栏（白字深青底，纯正像素沉浸感 + 自动3行防截字！）
    rect(ctx, 2, 112, 236, 46, "#1E293B");
    rect(ctx, 4, 114, 232, 42, "#D97706");
    rect(ctx, 6, 116, 228, 38, "#29526D");
    rect(ctx, 8, 118, 224, 34, "#1E3F54");

    ctx.fillStyle = "#FFFFFF";
    const wrapBattle = (fontStr, widthLimit) => {
      ctx.font = fontStr;
      const out = [];
      let cur = "";
      for (const ch of battle.message) {
        if (ctx.measureText(cur + ch).width > widthLimit) {
          out.push(cur);
          cur = ch;
        } else {
          cur += ch;
        }
      }
      if (cur) out.push(cur);
      return out;
    };
    let bLines = wrapBattle("bold 9.5px 'Microsoft YaHei', sans-serif", 204);
    if (bLines.length <= 2) {
      bLines.forEach((line, idx) => ctx.fillText(line, 14, 132 + idx * 14));
    } else {
      bLines = wrapBattle("bold 8.5px 'Microsoft YaHei', sans-serif", 206);
      bLines.slice(0, 3).forEach((line, idx) => ctx.fillText(line, 14, 128 + idx * 10.5));
    }

    const bounce = Math.floor(t / 260) % 2;
    const ax = 220;
    const ay = 143 + bounce;
    rect(ctx, ax, ay, 7, 1, "#FACC15");
    rect(ctx, ax + 1, ay + 1, 5, 1, "#FACC15");
    rect(ctx, ax + 2, ay + 2, 3, 1, "#FACC15");
    rect(ctx, ax + 3, ay + 3, 1, 1, "#FACC15");
  }

  return {
    rect,
    drawCharacter,
    drawTree,
    drawCampusBuilding,
    drawCampusBackdrop,
    drawUniversityBackdrop,
    drawUniProps,
    drawTravelCoastBackdrop,
    drawTimeCapsule,
    drawSignpost,
    drawChest,
    drawFlower,
    drawBubble,
    drawMountFujiBackdrop,
    drawEngagementBackdrop,
    drawEngagementProps,
    drawWeddingHallBackdrop,
    drawDialogueBox,
    drawLocationBanner,
    drawPokemonBattle
  };
})();
