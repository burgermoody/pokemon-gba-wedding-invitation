/**
 * 页面交互控制器：绑定 GBA 虚拟按键、典雅请柬数据、相册弹窗、倒计时与二维码生成
 */
(() => {
  const cfg = window.WEDDING_CONFIG;

  // 1. 填充典雅请柬内容
  function populateInvite() {
    document.getElementById("invGreeting").textContent = cfg.elderCard.greeting;
    document.getElementById("invNames").textContent = `${cfg.groomName}  ♥  ${cfg.brideName}`;
    document.getElementById("invDate").textContent = cfg.wedding.dateText;
    document.getElementById("invLunar").textContent = cfg.wedding.lunarText;
    document.getElementById("invPoem").textContent = cfg.elderCard.poem;
    document.getElementById("invRestaurant").textContent = cfg.wedding.restaurant;
    document.getElementById("invHall").textContent = cfg.wedding.hall;
    document.getElementById("invAddress").textContent = cfg.wedding.address;
    document.getElementById("invFooterNote").textContent = cfg.elderCard.footerNote;

    const schedEl = document.getElementById("invSchedule");
    schedEl.innerHTML = "";
    (cfg.wedding.schedule || []).forEach((item) => {
      const div = document.createElement("div");
      div.className = "schedule-item";
      div.innerHTML = `<strong>${item.time}</strong><span>${item.label}</span>`;
      schedEl.appendChild(div);
    });
    updateCountdown();
  }

  function updateCountdown() {
    const target = new Date(cfg.wedding.isoDate).getTime();
    const diff = target - Date.now();
    const el = document.getElementById("invCountdown");
    if (isNaN(target)) {
      el.textContent = "期待 2028 年 5 月 20 日与您相见";
      return;
    }
    if (diff <= 0) {
      el.textContent = "🎉 婚礼幸福进行中 / 永结同心！";
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const cdText = `⏳ 距离 2028.05.20 婚礼还有 ${days} 天 ${hours} 小时`;
    el.textContent = cdText;
    const elderCd = document.getElementById("elderCountdown");
    if (elderCd) elderCd.textContent = cdText;
  }

  // 2. 双模式视图与弹窗控制
  const modeGate = document.getElementById("modeGate");
  const elderView = document.getElementById("elderView");
  const gameView = document.getElementById("gameView");
  const inviteModal = document.getElementById("inviteModal");
  const qrModal = document.getElementById("qrModal");
  const photoModal = document.getElementById("photoModal");
  const blessingModal = document.getElementById("blessingModal");
  const pokedexModal = document.getElementById("pokedexModal");
  const travelMapModal = document.getElementById("travelMapModal");
  const qrInput = document.getElementById("qrUrlInput");
  const qrCanvas = document.getElementById("qrCanvas");

  function openInvite() {
    updateCountdown();
    inviteModal.classList.add("open");
  }
  function closeInvite() {
    inviteModal.classList.remove("open");
  }

  // 相册弹窗（支持按关卡分组过滤：all / travel / fuji / wedding）
  let currentPhotos = [];
  let photoIdx = 0;
  let onPhotoCloseCb = null;

  function renderPhoto() {
    if (!currentPhotos.length) return;
    photoIdx = (photoIdx + currentPhotos.length) % currentPhotos.length;
    const item = currentPhotos[photoIdx];
    document.getElementById("photoImg").src = item.src;
    document.getElementById("photoTag").textContent = item.tag;
    document.getElementById("photoCaption").textContent = item.caption;
    document.getElementById("photoCounter").textContent = `${photoIdx + 1} / ${currentPhotos.length}`;
    const multi = currentPhotos.length > 1;
    document.getElementById("btnPrevPhoto").style.visibility = multi ? "visible" : "hidden";
    document.getElementById("btnNextPhoto").style.visibility = multi ? "visible" : "hidden";
    const watchBtn = document.getElementById("btnWatchFujiVideo");
    if (watchBtn) {
      watchBtn.style.display = item.category === "fuji" ? "inline-block" : "none";
    }
  }

  function openPhoto(options = {}) {
    closeInvite();
    const all = cfg.photos || [];
    if (Array.isArray(options.customList) && options.customList.length) {
      currentPhotos = options.customList;
    } else {
      const category = options.category || "all";
      currentPhotos = category === "all" ? all : all.filter((p) => p.category === category);
      if (!currentPhotos.length) currentPhotos = all;
    }
    photoIdx = options.startIndex || 0;
    onPhotoCloseCb = options.onClose || null;
    const badgeEl = photoModal.querySelector(".invite-badge");
    if (badgeEl) badgeEl.textContent = options.title || "全部记忆珍藏馆";
    renderPhoto();
    photoModal.classList.add("open");
  }

  function closePhoto() {
    photoModal.classList.remove("open");
    const cb = onPhotoCloseCb;
    onPhotoCloseCb = null;
    if (cb) cb();
  }

  // ===== 高定竖版婚礼邀请海报（750×1220）+ 纯囍字二维码双视图 =====
  const posterCanvas = document.getElementById("posterCanvas");
  const posterPreviewImg = document.getElementById("posterPreviewImg");
  const posterViewBox = document.getElementById("posterViewBox");
  const qrOnlyBox = document.getElementById("qrOnlyBox");
  const tabPosterView = document.getElementById("tabPosterView");
  const tabQrView = document.getElementById("tabQrView");
  let shareMode = "poster";

  function drawRoundedRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function renderPosterCanvas() {
    if (!posterCanvas) return;
    const c = posterCanvas.getContext("2d");
    const W = posterCanvas.width;
    const H = posterCanvas.height;

    const paint = (heroImg) => {
      // 1. 纯净高定宣纸底色（去掉外圈红边，整体更轻盈大气、像精品实体请柬）
      const bgGrad = c.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, "#fffdf9");
      bgGrad.addColorStop(0.6, "#fdf8ee");
      bgGrad.addColorStop(1, "#f8efe0");
      c.fillStyle = bgGrad;
      c.fillRect(0, 0, W, H);

      // 极细香槟金内框线（20px 留白，精致克制不抢戏）
      drawRoundedRect(c, 20, 20, W - 40, H - 40, 14);
      c.lineWidth = 1.2;
      c.strokeStyle = "rgba(196, 156, 92, 0.52)";
      c.stroke();

      // 2. 顶部极简烫金眉标
      c.fillStyle = "#9e7538";
      c.font = "bold 17px Georgia, 'Songti SC', serif";
      c.textAlign = "center";
      c.fillText("W E D D I N G   I N V I T A T I O N   ·   诚 挚 邀 请", W / 2, 58);

      // 3. 杂志级超大主视觉人物画框（铺满 63% 画面高度，cover 裁切无黑边）
      const px = 42;
      const py = 76;
      const pw = W - 84;
      const ph = 752;
      c.save();
      drawRoundedRect(c, px, py, pw, ph, 14);
      c.fillStyle = "#5b060b";
      c.fill();
      c.clip();
      if (heroImg && heroImg.naturalWidth > 0) {
        const scale = Math.max(pw / heroImg.naturalWidth, ph / heroImg.naturalHeight);
        const dw = heroImg.naturalWidth * scale;
        const dh = heroImg.naturalHeight * scale;
        const dx = px + (pw - dw) / 2;
        const dy = py + (ph - dh) * 0.16;
        c.drawImage(heroImg, dx, dy, dw, dh);
      }
      // 底部轻柔暖米渐变过渡，让画框更有刊物大片质感
      const fadeGrad = c.createLinearGradient(0, py + ph - 64, 0, py + ph);
      fadeGrad.addColorStop(0, "rgba(253, 248, 238, 0)");
      fadeGrad.addColorStop(1, "rgba(253, 248, 238, 0.22)");
      c.fillStyle = fadeGrad;
      c.fillRect(px, py + ph - 64, pw, 64);
      c.restore();

      drawRoundedRect(c, px, py, pw, ph, 14);
      c.lineWidth = 1.5;
      c.strokeStyle = "rgba(204, 166, 102, 0.78)";
      c.stroke();

      // 4. 高定刊物排版：新人姓名、吉日与宴会厅
      c.textAlign = "center";
      c.fillStyle = "#7c1820";
      c.font = "bold 52px 'Songti SC', 'STSong', 'SimSun', Georgia, serif";
      c.fillText(`${cfg.groomName}   &   ${cfg.brideName}`, W / 2, 892);

      // 精致金线菱形分隔符
      c.strokeStyle = "rgba(196, 156, 92, 0.65)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(118, 916);
      c.lineTo(W / 2 - 22, 916);
      c.moveTo(W / 2 + 22, 916);
      c.lineTo(W - 118, 916);
      c.stroke();
      c.fillStyle = "#c89b54";
      c.font = "16px Georgia, serif";
      c.fillText("✦", W / 2, 922);

      c.fillStyle = "#8f6528";
      c.font = "bold 25px Georgia, 'Microsoft YaHei', sans-serif";
      c.fillText("2028 · 05 · 20   |   农历四月廿六 · 星期六", W / 2, 958);

      c.fillStyle = "#3f2e26";
      c.font = "bold 22px 'Microsoft YaHei', 'PingFang SC', sans-serif";
      c.fillText(`${cfg.wedding.restaurant} · ${cfg.wedding.hall}`, W / 2, 994);

      c.fillStyle = "#857367";
      c.font = "17px 'Microsoft YaHei', 'PingFang SC', sans-serif";
      c.fillText("10:00 迎宾  ·  10:30 合影  ·  11:30 仪式  ·  12:00 开席", W / 2, 1026);

      // 5. 底部精致紧凑型二维码条（克制优雅，绝不喧宾夺主）
      const fx = 42;
      const fy = 1052;
      const fw = W - 84;
      const fh = 122;
      drawRoundedRect(c, fx, fy, fw, fh, 12);
      c.fillStyle = "rgba(255, 255, 255, 0.9)";
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = "rgba(204, 166, 102, 0.45)";
      c.stroke();

      // 左侧简洁扫码引导文案
      c.textAlign = "left";
      c.fillStyle = "#8b1c24";
      c.font = "bold 22px 'Songti SC', 'Microsoft YaHei', serif";
      c.fillText("长按识别二维码 · 开启电子请柬", fx + 24, fy + 44);

      c.fillStyle = "#5c4d44";
      c.font = "16px 'Microsoft YaHei', 'PingFang SC', sans-serif";
      c.fillText("长辈大字版 · 6 关像素爱情冒险 · 地图导航与祝福墙", fx + 24, fy + 76);

      c.fillStyle = "#b0884a";
      c.font = "bold 14px monospace";
      c.fillText("your-wedding-site.example.com", fx + 24, fy + 102);

      // 右侧小巧高清囍字二维码（96×96，扫码清晰且比例协调）
      const qrSize = 96;
      const qx = fx + fw - qrSize - 16;
      const qy = fy + (fh - qrSize) / 2;
      drawRoundedRect(c, qx - 4, qy - 4, qrSize + 8, qrSize + 8, 8);
      c.fillStyle = "#fffdf8";
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = "#e2cba4";
      c.stroke();
      c.drawImage(qrCanvas, qx, qy, qrSize, qrSize);
      c.textAlign = "center";

      if (posterPreviewImg) {
        posterPreviewImg.src = posterCanvas.toDataURL("image/png");
      }
    };

    const img = new Image();
    img.onload = () => paint(img);
    img.onerror = () => paint(null);
    img.src = "./assets/photos/demo_cover.jpg";
  }

  function switchShareTab(mode) {
    shareMode = mode;
    if (tabPosterView) tabPosterView.classList.toggle("active", mode === "poster");
    if (tabQrView) tabQrView.classList.toggle("active", mode === "qr");
    if (posterViewBox) posterViewBox.style.display = mode === "poster" ? "flex" : "none";
    if (qrOnlyBox) qrOnlyBox.style.display = mode === "qr" ? "block" : "none";
    const dlBtn = document.getElementById("btnDownloadQr");
    if (dlBtn) {
      dlBtn.textContent = mode === "poster" ? "⬇ 下载高清海报 PNG" : "⬇ 下载二维码 PNG";
    }
  }

  function renderQr(url) {
    const targetUrl = (url || "").trim() || cfg.shareUrl || window.location.href;
    qrInput.value = targetUrl;
    window.PixelQR.renderToCanvas(qrCanvas, targetUrl);
    renderPosterCanvas();
  }

  function openQr() {
    closeInvite();
    switchShareTab("poster");
    renderQr(qrInput.value || cfg.shareUrl || window.location.href);
    qrModal.classList.add("open");
  }
  function closeQr() {
    qrModal.classList.remove("open");
  }

  // ===== 日本富士山求婚现场原版视频弹窗（自动暂停/恢复游戏背景音乐，绝不串音！） =====
  const videoModal = document.getElementById("videoModal");
  const fujiVideoEl = document.getElementById("fujiVideoEl");
  let bgmTrackBeforeVideo = null;
  let onVideoCloseCb = null;

  function openFujiVideo(onClose = null) {
    closeInvite();
    onVideoCloseCb = typeof onClose === "function" ? onClose : null;
    if (!window.gbaAudio.muted && window.gbaAudio.currentTrack) {
      bgmTrackBeforeVideo = window.gbaAudio.currentTrack;
      window.gbaAudio.stopBgm(true);
    } else {
      bgmTrackBeforeVideo = null;
    }
    if (videoModal) videoModal.classList.add("open");
    if (fujiVideoEl) {
      fujiVideoEl.currentTime = 0;
      fujiVideoEl.play().catch(() => {});
    }
  }

  function closeFujiVideo() {
    if (fujiVideoEl) {
      try { fujiVideoEl.pause(); } catch (_) {}
    }
    if (videoModal) videoModal.classList.remove("open");
    if (bgmTrackBeforeVideo && !window.gbaAudio.muted) {
      const t = bgmTrackBeforeVideo;
      bgmTrackBeforeVideo = null;
      window.gbaAudio.currentTrack = null;
      window.gbaAudio.playBgm(t);
    }
    const cb = onVideoCloseCb;
    onVideoCloseCb = null;
    if (cb) cb();
  }

  // ===== 双模式切换：长辈关怀模式（全屏大字电子请帖） <-> 趣味闯关模式（GBA像素冒险） =====
  function enterElderMode() {
    if (modeGate) modeGate.classList.add("hidden");
    if (gameView) gameView.classList.add("hidden");
    if (elderView) elderView.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.gbaAudio.ensureCtx();
    window.gbaAudio.playBgm("ch4");
  }

  function enterGameMode() {
    if (modeGate) modeGate.classList.add("hidden");
    if (elderView) elderView.classList.remove("active");
    if (gameView) gameView.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.gbaAudio.ensureCtx();
    window.gbaAudio.sfxConfirm();
    window.gbaAudio.playBgm("ch1");
  }

  document.getElementById("btnPickElder")?.addEventListener("click", enterElderMode);
  document.getElementById("btnPickGame")?.addEventListener("click", enterGameMode);

  // 顶部「长辈关怀」按钮直接切到全屏大字长辈关怀请帖
  document.getElementById("btnElderMode").addEventListener("click", enterElderMode);
  document.getElementById("btnSwitchToGame")?.addEventListener("click", enterGameMode);
  document.getElementById("btnElderTryGame")?.addEventListener("click", enterGameMode);

  // 长辈关怀页专属大按钮：默认标准清晰字号，可按需一键开启超大字号
  const btnElderFontToggle = document.getElementById("btnElderFontToggle");
  if (btnElderFontToggle && elderView) {
    btnElderFontToggle.addEventListener("click", () => {
      const isXl = elderView.classList.toggle("elder-xl");
      btnElderFontToggle.textContent = isXl ? "🔍 超大字：开" : "🔍 超大字：关";
    });
  }

  const btnElderMute = document.getElementById("btnElderMute");
  if (btnElderMute) {
    btnElderMute.addEventListener("click", () => {
      const muted = window.gbaAudio.toggleMute();
      btnElderMute.textContent = muted ? "🔇 音乐：关" : "🔊 音乐：开";
      const btnMuteRef = document.getElementById("btnMute");
      const muteLbl = document.getElementById("muteLabel");
      if (btnMuteRef) btnMuteRef.classList.toggle("muted", muted);
      if (muteLbl) muteLbl.textContent = muted ? "已静音" : "音乐开";
    });
  }

  document.getElementById("btnElderNav")?.addEventListener("click", () => {
    if (cfg.wedding.mapUrl) window.open(cfg.wedding.mapUrl, "_blank");
  });
  document.getElementById("btnElderBaiduNav")?.addEventListener("click", () => {
    if (cfg.wedding.baiduMapUrl) window.open(cfg.wedding.baiduMapUrl, "_blank");
  });
  document.getElementById("btnElderVideo")?.addEventListener("click", () => openFujiVideo());
  document.getElementById("btnOpenVideoFromInvite")?.addEventListener("click", () => openFujiVideo());
  document.getElementById("btnWatchFujiVideo")?.addEventListener("click", () => openFujiVideo());
  document.getElementById("closeVideo")?.addEventListener("click", closeFujiVideo);
  document.getElementById("btnCloseVideo")?.addEventListener("click", closeFujiVideo);
  document.getElementById("btnElderAllPhotos")?.addEventListener("click", () => openPhoto({ category: "all", title: "全部 6 张示例婚纱与爱情珍藏", startIndex: 4 }));
  document.getElementById("btnElderBlessing")?.addEventListener("click", openBlessings);
  document.getElementById("btnElderQr")?.addEventListener("click", openQr);

  // 支持直达参数：?mode=elder 直进长辈关怀大字请帖，?mode=game 直进闯关版
  const urlMode = new URLSearchParams(window.location.search).get("mode");
  if (urlMode === "elder") {
    enterElderMode();
  } else if (urlMode === "game") {
    enterGameMode();
  }

  document.getElementById("closeInvite").addEventListener("click", closeInvite);
  document.getElementById("btnBackToGame").addEventListener("click", closeInvite);

  document.getElementById("btnShowPhotos").addEventListener("click", () => openPhoto({ category: "all", title: "婚纱与回忆珍藏馆", startIndex: 4 }));
  document.getElementById("btnOpenPhotosFromInvite").addEventListener("click", () => openPhoto({ category: "all", title: "婚纱与回忆珍藏馆", startIndex: 4 }));
  document.getElementById("closePhoto").addEventListener("click", closePhoto);
  document.getElementById("btnPhotoContinue").addEventListener("click", closePhoto);
  document.getElementById("btnPrevPhoto").addEventListener("click", () => {
    photoIdx--;
    renderPhoto();
  });
  document.getElementById("btnNextPhoto").addEventListener("click", () => {
    photoIdx++;
    renderPhoto();
  });

  // ===== 第 2 关宝箱专属：10 城山海恋爱足迹引导地图（按序打卡，最后抵达日本承接第 3 关求婚！） =====
  let activeCityIdx = 0;
  let activeCityPhotoIdx = 0;
  const visitedCities = new Set();

  function renderTravelCity() {
    const cities = cfg.travelMap || [];
    const city = cities[activeCityIdx];
    if (!city) return;
    visitedCities.add(city.id);

    const nextIdx = activeCityIdx < cities.length - 1 ? activeCityIdx + 1 : -1;
    document.querySelectorAll(".map-pin").forEach((el, idx) => {
      el.classList.toggle("active", idx === activeCityIdx);
      el.classList.toggle("visited", visitedCities.has(el.dataset.id) && idx !== activeCityIdx);
      el.classList.toggle("next-hint", idx === nextIdx);
    });

    const photos = city.photos || (city.photo ? [{ src: city.photo, note: city.note }] : []);
    const curPhoto = photos[activeCityPhotoIdx] || photos[0];
    const imgEl = document.getElementById("mapPreviewImg");
    if (curPhoto && curPhoto.src) {
      imgEl.style.display = "block";
      imgEl.src = curPhoto.src;
    } else {
      imgEl.style.display = "none";
    }

    // 同一城市多张照片切换小按钮
    const subEl = document.getElementById("mapSubPhotos");
    if (subEl) {
      subEl.innerHTML = "";
      if (photos.length > 1) {
        photos.forEach((_, pIdx) => {
          const b = document.createElement("button");
          b.className = "subphoto-btn" + (pIdx === activeCityPhotoIdx ? " active" : "");
          b.textContent = `照片 ${pIdx + 1}/${photos.length}`;
          b.addEventListener("click", () => {
            activeCityPhotoIdx = pIdx;
            window.gbaAudio.sfxConfirm();
            renderTravelCity();
          });
          subEl.appendChild(b);
        });
      }
    }

    document.getElementById("mapPreviewTitle").textContent = `📍 ${city.name}`;
    document.getElementById("mapPreviewNote").textContent = (curPhoto && curPhoto.note) || city.note || "";

    // 引导按钮：依次带你去下一站，最后一站「⑩ 日本」直接无缝承接第 3 关富士山求婚！
    const nextBtn = document.getElementById("btnNextTravelCity");
    if (nextBtn) {
      if (nextIdx >= 0) {
        const nextCity = cities[nextIdx];
        nextBtn.textContent = `下一站：${nextCity.step} ${nextCity.shortName} ▶`;
      } else {
        nextBtn.textContent = "💍 启程第 4 关：富士山求婚 ▶";
      }
    }
  }

  function openTravelMap() {
    closeInvite();
    const board = document.getElementById("travelMapBoard");
    board.querySelectorAll(".map-pin").forEach((n) => n.remove());
    const cities = cfg.travelMap || [];
    cities.forEach((city, idx) => {
      const btn = document.createElement("button");
      btn.className = "map-pin" + (city.isFinal ? " final-stop" : "");
      btn.dataset.id = city.id;
      btn.style.left = `${city.x}%`;
      btn.style.top = `${city.y}%`;
      btn.textContent = city.isFinal ? `✈️ ${city.step}${city.shortName}` : `${city.step}${city.shortName}`;
      btn.addEventListener("click", () => {
        window.gbaAudio.sfxConfirm();
        activeCityIdx = idx;
        activeCityPhotoIdx = 0;
        renderTravelCity();
      });
      board.appendChild(btn);
    });
    activeCityIdx = 0;
    activeCityPhotoIdx = 0;
    renderTravelCity();
    travelMapModal.classList.add("open");
  }

  function closeTravelMap() {
    travelMapModal.classList.remove("open");
  }

  document.getElementById("btnNextTravelCity")?.addEventListener("click", () => {
    const cities = cfg.travelMap || [];
    window.gbaAudio.sfxConfirm();
    if (activeCityIdx < cities.length - 1) {
      activeCityIdx++;
      activeCityPhotoIdx = 0;
      renderTravelCity();
    } else {
      // 打卡完「⑩ 日本」后，直接平滑飞往第 3 关富士山湖畔求婚！
      closeTravelMap();
      window.WeddingGame.jumpTo("ch3");
    }
  });

  document.getElementById("closeTravelMap").addEventListener("click", closeTravelMap);
  document.getElementById("btnCloseTravelMap").addEventListener("click", closeTravelMap);

  // ===== 主角图鉴 · 宝可梦成长进化史 =====
  let dexWho = "groom";
  let dexStage = 0;
  let dexPhotoIdx = 0;
  let dexEvolving = false;

  function renderPokedex() {
    const entry = cfg.pokedex?.[dexWho];
    if (!entry) return;
    const stage = entry.stages[dexStage];
    const photo = stage.photos[dexPhotoIdx] || stage.photos[0];

    document.getElementById("tabGroom").classList.toggle("active", dexWho === "groom");
    document.getElementById("tabBride").classList.toggle("active", dexWho === "bride");
    document.getElementById("dexTitle").textContent = `${entry.no} · ${stage.title}`;
    document.getElementById("dexType").textContent = entry.type;
    document.getElementById("dexLv").textContent = stage.lv;
    document.getElementById("dexImg").src = photo.src;
    document.getElementById("dexNote").textContent = photo.note;

    // 进化阶段条
    const stepsEl = document.getElementById("evoSteps");
    stepsEl.innerHTML = "";
    entry.stages.forEach((st, idx) => {
      const btn = document.createElement("button");
      btn.className = "evo-pill" + (idx === dexStage ? " active" : "");
      btn.textContent = st.lv.split(" ")[1] || st.lv;
      btn.addEventListener("click", () => {
        if (dexEvolving) return;
        dexStage = idx;
        dexPhotoIdx = 0;
        window.gbaAudio.sfxConfirm();
        renderPokedex();
      });
      stepsEl.appendChild(btn);
      if (idx < entry.stages.length - 1) {
        const arrow = document.createElement("span");
        arrow.textContent = "→";
        arrow.style.color = "#c89b54";
        stepsEl.appendChild(arrow);
      }
    });

    // 同阶段多张童年照切换
    const subEl = document.getElementById("dexSubPhotos");
    subEl.innerHTML = "";
    if (stage.photos.length > 1) {
      stage.photos.forEach((_, idx) => {
        const b = document.createElement("button");
        b.className = "subphoto-btn" + (idx === dexPhotoIdx ? " active" : "");
        b.textContent = `萌照 ${idx + 1}/${stage.photos.length}`;
        b.addEventListener("click", () => {
          dexPhotoIdx = idx;
          window.gbaAudio.sfxConfirm();
          renderPokedex();
        });
        subEl.appendChild(b);
      });
    }

    const evoBtn = document.getElementById("btnEvolve");
    if (dexStage < entry.stages.length - 1) {
      evoBtn.textContent = "✨ 触发宝可梦进化！";
    } else {
      evoBtn.textContent = "🔄 回到童年形态";
    }
  }

  function openPokedex(who = "groom") {
    closeInvite();
    dexWho = who;
    dexStage = 0;
    dexPhotoIdx = 0;
    renderPokedex();
    pokedexModal.classList.add("open");
  }

  function closePokedex() {
    pokedexModal.classList.remove("open");
  }

  document.getElementById("btnShowPokedex").addEventListener("click", () => openPokedex("groom"));
  document.getElementById("closePokedex").addEventListener("click", closePokedex);
  document.getElementById("btnClosePokedex").addEventListener("click", closePokedex);
  document.getElementById("tabGroom").addEventListener("click", () => {
    if (dexEvolving) return;
    dexWho = "groom";
    dexStage = 0;
    dexPhotoIdx = 0;
    window.gbaAudio.sfxConfirm();
    renderPokedex();
  });
  document.getElementById("tabBride").addEventListener("click", () => {
    if (dexEvolving) return;
    dexWho = "bride";
    dexStage = 0;
    dexPhotoIdx = 0;
    window.gbaAudio.sfxConfirm();
    renderPokedex();
  });
  document.getElementById("btnEvolve").addEventListener("click", () => {
    if (dexEvolving) return;
    const entry = cfg.pokedex?.[dexWho];
    if (!entry) return;
    if (dexStage >= entry.stages.length - 1) {
      dexStage = 0;
      dexPhotoIdx = 0;
      window.gbaAudio.sfxConfirm();
      renderPokedex();
      return;
    }

    dexEvolving = true;
    const oldSrc = entry.stages[dexStage].photos[dexPhotoIdx]?.src || entry.stages[dexStage].photos[0].src;
    const nextStageObj = entry.stages[dexStage + 1];
    const newSrc = nextStageObj.photos[0].src;

    const stageBox = document.getElementById("dexStageBox");
    const whiteout = document.getElementById("dexWhiteout");
    const whosThat = document.getElementById("dexWhosThat");
    const imgEl = document.getElementById("dexImg");
    const noteEl = document.getElementById("dexNote");
    const evoBtn = document.getElementById("btnEvolve");

    // 预加载下一阶段照片，避免切换闪烁卡顿
    const pre = new Image();
    pre.src = newSrc;

    evoBtn.textContent = "✨ 正在进化中……";
    noteEl.textContent = `咦！？${entry.name}的样子正在发生变化……！`;
    whosThat.classList.remove("show");
    stageBox.classList.add("evo-bg");
    imgEl.classList.add("evo-silhouette");

    // 同步播放 5.5 秒正版中文动漫原声（0~3s 经典前奏 + 3~5.3s 原声「我是谁？！」）
    window.gbaAudio.playWhosThatVoice("我是谁？");

    // 0 ~ 3.0s：配合原声经典前奏，旧形态 ↔ 新形态纯白剪影加速交替闪切！
    const intervals = [340, 300, 260, 230, 200, 175, 150, 130, 110, 95, 85, 75, 70, 65, 60];
    let step = 0;
    function flashNext() {
      if (step >= intervals.length) {
        // 约 3.0s：刚好踩中原声喊出「我是谁？！」定格纯白剪影 + 弹出悬念大字！
        imgEl.src = newSrc;
        imgEl.style.transform = "scale(1.06)";
        whosThat.classList.add("show");
        noteEl.textContent = "❓ 我是谁？！猜猜进化成了什么样子……";

        setTimeout(() => {
          // 约 5.3s：原声「我是谁？！」播完瞬间，全屏纯白闪爆揭晓新形态！
          whosThat.classList.remove("show");
          whiteout.classList.remove("flash");
          void whiteout.offsetWidth;
          whiteout.classList.add("flash");

          setTimeout(() => {
            dexStage++;
            dexPhotoIdx = 0;
            imgEl.classList.remove("evo-silhouette");
            imgEl.style.transform = "";
            stageBox.classList.remove("evo-bg");
            renderPokedex();
            noteEl.textContent = `🎉 答案揭晓！是【${nextStageObj.title}】！`;
            imgEl.classList.remove("evo-pop");
            void imgEl.offsetWidth;
            imgEl.classList.add("evo-pop");
            window.gbaAudio.sfxItemGet();
            dexEvolving = false;
          }, 220);
        }, 2250);
        return;
      }
      imgEl.src = step % 2 === 0 ? newSrc : oldSrc;
      imgEl.style.transform = step % 2 === 0 ? "scale(1.07)" : "scale(0.96)";
      const delay = intervals[step];
      step++;
      setTimeout(flashNext, delay);
    }
    setTimeout(flashNext, 350);
  });

  // 亲友全网共享祝福墙（优先读写阿里云 /api/blessings 实时共享，离线或本地静态预览自动兜底 localStorage）
  const BLESSING_KEY = "poke_wedding_blessings_v1";
  const DEFAULT_BLESSINGS = [
    { author: "最爱你们的弟弟", text: "祝姐姐和姐夫新婚快乐！从2020.09.01到永远，一直甜下去，少喊几句神经病哈哈！" },
    { author: "高中爆料室友", text: "当年一句梦话直接牵出神仙爱情，祝林小满和苏晴百年好合，早生贵子！" },
    { author: "富士山见证者", text: "以富士山为证的浪漫太绝了！2027.2.9 星空礼宴银杏厅准时来搂席！" },
    { author: "亲友团代表", text: "佳偶天成，永结同心！祝两位主角开启最幸福的人生新冒险！" }
  ];
  const NOTE_COLORS = ["#FEF9C3", "#FCE7F3", "#E0F2FE", "#DCFCE7", "#FFEDD5", "#F3E8FF"];
  let cachedBlessings = null;

  function loadLocalBlessings() {
    try {
      const saved = JSON.parse(localStorage.getItem(BLESSING_KEY) || "null");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (_) {}
    return [...DEFAULT_BLESSINGS];
  }

  function paintBlessings(list) {
    const grid = document.getElementById("blessingWallGrid");
    grid.innerHTML = "";
    (list || []).forEach((item, i) => {
      const card = document.createElement("div");
      card.className = "blessing-note";
      card.style.background = NOTE_COLORS[i % NOTE_COLORS.length];
      card.style.transform = `rotate(${i % 2 === 0 ? -1.4 : 1.4}deg)`;
      const body = document.createElement("div");
      body.textContent = item.text;
      const author = document.createElement("div");
      author.className = "blessing-note-author";
      author.textContent = `—— ${item.author}`;
      card.appendChild(body);
      card.appendChild(author);
      grid.appendChild(card);
    });
  }

  async function refreshBlessingsFromServer() {
    try {
      const res = await fetch("/api/blessings", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.list)) {
        cachedBlessings = data.list;
        try { localStorage.setItem(BLESSING_KEY, JSON.stringify(data.list)); } catch (_) {}
        paintBlessings(data.list);
        return;
      }
    } catch (_) {
      // 本地静态预览或离线时自动使用本地缓存
    }
    paintBlessings(cachedBlessings || loadLocalBlessings());
  }

  function openBlessings() {
    closeInvite();
    paintBlessings(cachedBlessings || loadLocalBlessings());
    blessingModal.classList.add("open");
    refreshBlessingsFromServer();
  }
  function closeBlessings() {
    blessingModal.classList.remove("open");
  }

  document.getElementById("btnShowBlessings").addEventListener("click", openBlessings);
  document.getElementById("btnOpenBlessingsFromInvite").addEventListener("click", openBlessings);
  document.getElementById("closeBlessing").addEventListener("click", closeBlessings);
  document.getElementById("btnCloseBlessing").addEventListener("click", closeBlessings);
  const btnSendBlessing = document.getElementById("btnSendBlessing");
  btnSendBlessing.addEventListener("click", async () => {
    const authorEl = document.getElementById("blessingAuthor");
    const textEl = document.getElementById("blessingText");
    const text = textEl.value.trim();
    if (!text) {
      textEl.focus();
      return;
    }
    const author = authorEl.value.trim() || "匿名亲友";
    btnSendBlessing.disabled = true;
    const oldLabel = btnSendBlessing.textContent;
    btnSendBlessing.textContent = "⏳ 正在贴上祝福墙...";

    try {
      const res = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, text })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.list)) {
          cachedBlessings = data.list;
          try { localStorage.setItem(BLESSING_KEY, JSON.stringify(data.list)); } catch (_) {}
          textEl.value = "";
          window.gbaAudio.sfxItemGet();
          paintBlessings(data.list);
          btnSendBlessing.disabled = false;
          btnSendBlessing.textContent = oldLabel;
          return;
        }
      }
    } catch (_) {
      // 离线/本地静态预览兜底
    }

    const list = cachedBlessings || loadLocalBlessings();
    list.unshift({ author, text });
    cachedBlessings = list;
    try { localStorage.setItem(BLESSING_KEY, JSON.stringify(list)); } catch (_) {}
    textEl.value = "";
    window.gbaAudio.sfxItemGet();
    paintBlessings(list);
    btnSendBlessing.disabled = false;
    btnSendBlessing.textContent = oldLabel;
  });

  document.getElementById("btnShowQr").addEventListener("click", openQr);
  document.getElementById("btnOpenQrFromInvite").addEventListener("click", openQr);
  document.getElementById("closeQr").addEventListener("click", closeQr);
  tabPosterView?.addEventListener("click", () => switchShareTab("poster"));
  tabQrView?.addEventListener("click", () => switchShareTab("qr"));

  document.getElementById("btnRegenQr").addEventListener("click", () => renderQr(qrInput.value));
  qrInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") renderQr(qrInput.value);
  });

  document.getElementById("btnDownloadQr").addEventListener("click", () => {
    const link = document.createElement("a");
    if (shareMode === "poster" && posterCanvas) {
      link.download = "wedding-invitation-poster.png";
      link.href = posterCanvas.toDataURL("image/png");
    } else {
      link.download = "wedding-invitation-qr.png";
      link.href = qrCanvas.toDataURL("image/png");
    }
    link.click();
  });

  document.getElementById("btnMapNav").addEventListener("click", () => {
    if (cfg.wedding.mapUrl) {
      window.open(cfg.wedding.mapUrl, "_blank");
    }
  });
  document.getElementById("btnBaiduMapNav")?.addEventListener("click", () => {
    if (cfg.wedding.baiduMapUrl) {
      window.open(cfg.wedding.baiduMapUrl, "_blank");
    }
  });

  // 3. 音乐开关
  const btnMute = document.getElementById("btnMute");
  const muteLabel = document.getElementById("muteLabel");
  btnMute.addEventListener("click", () => {
    const muted = window.gbaAudio.toggleMute();
    btnMute.classList.toggle("muted", muted);
    if (muteLabel) {
      muteLabel.textContent = muted ? "已静音" : "音乐开";
    }
  });

  // 4. 虚拟手柄绑定
  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const press = (e) => {
      e.preventDefault();
      btn.classList.add("pressed");
      window.WeddingGame.setKey(dir, true);
    };
    const release = (e) => {
      e.preventDefault();
      btn.classList.remove("pressed");
      window.WeddingGame.setKey(dir, false);
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointerleave", release);
    btn.addEventListener("pointercancel", release);
  });

  document.getElementById("btnA").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    window.WeddingGame.pressA();
  });

  // 经典 SELECT / START 橡胶快捷键（SELECT 婚书请柬版 · START 婚纱相册）
  const btnSelect = document.getElementById("btnSelect");
  const btnStart = document.getElementById("btnStart");
  if (btnSelect) {
    btnSelect.addEventListener("click", () => {
      window.gbaAudio.sfxConfirm();
      openInvite();
    });
  }
  if (btnStart) {
    btnStart.addEventListener("click", () => {
      window.gbaAudio.sfxConfirm();
      openPhoto({ category: "all", title: "婚纱与回忆珍藏馆", startIndex: 4 });
    });
  }

  // B 键：弹窗打开时一键关闭；探索时按住风速鞋冲刺、短按撒爱心；对话/对战中加速推进
  const btnB = document.getElementById("btnB");
  const releaseB = (e) => {
    e.preventDefault();
    window.WeddingGame.setKey("run", false);
  };
  btnB.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (inviteModal.classList.contains("open")) {
      closeInvite();
      return;
    }
    if (photoModal.classList.contains("open")) {
      closePhoto();
      return;
    }
    if (blessingModal.classList.contains("open")) {
      closeBlessings();
      return;
    }
    if (pokedexModal.classList.contains("open")) {
      closePokedex();
      return;
    }
    if (travelMapModal.classList.contains("open")) {
      closeTravelMap();
      return;
    }
    if (videoModal && videoModal.classList.contains("open")) {
      closeFujiVideo();
      return;
    }
    if (qrModal.classList.contains("open")) {
      closeQr();
      return;
    }
    window.WeddingGame.setKey("run", true);
    window.WeddingGame.pressB();
  });
  btnB.addEventListener("pointerup", releaseB);
  btnB.addEventListener("pointerleave", releaseB);
  btnB.addEventListener("pointercancel", releaseB);

  // 5. 章节快跳按钮
  const chips = document.querySelectorAll(".ch-chip");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      window.WeddingGame.jumpTo(chip.dataset.scene);
    });
  });

  function onSceneChange(sceneName) {
    chips.forEach((c) => c.classList.toggle("active", c.dataset.scene === sceneName));
    const tip = document.getElementById("objectiveTip");
    if (sceneName === "title") {
      tip.textContent = "按 A 键或点击屏幕开始冒险";
    } else {
      tip.textContent = cfg.chapters[sceneName]?.objective || "";
    }
  }

  populateInvite();
  window.WeddingGame.init(document.getElementById("gameCanvas"), {
    onSceneChange,
    onOpenInvite: openInvite,
    onOpenPhoto: openPhoto,
    onOpenPokedex: openPokedex,
    onOpenTravelMap: openTravelMap,
    onOpenBlessings: openBlessings,
    onOpenVideo: openFujiVideo
  });
})();
