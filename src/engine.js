/**
 * GBA Pokémon-style Wedding RPG Engine（真实剧情 + 照片彩蛋完整版）
 * 林小满 ♥ 苏晴 · 2028.05.20
 */
window.WeddingGame = (() => {
  const W = 240;
  const H = 160;

  let canvas, ctx;
  let state = {
    scene: "title",
    t: 0,
    fade: 0,
    fadeDir: 0,
    nextScene: null,

    player: { x: 26, y: 84, dir: "right", frame: 0, moveTimer: 0, outfit: "campus", pose: "walk" },
    partner: { x: 192, y: 82, dir: "left", frame: 0, outfit: "campus", pose: "walk" },
    roommate: { x: 112, y: 74, dir: "down" },
    brother: { x: 146, y: 118, dir: "left" },
    tapTarget: null,

    chestOpened: false,
    roommateTalked: false,
    brotherTalked: false,
    candyPopped: false,
    fujiStage: "free",
    battle: null, // GBA 宝可梦趣味求婚对战状态
    weddingCelebrating: false,
    bubbles: [],
    particles: [],

    dialogueQueue: [],
    dialogueIndex: 0,
    dialogueChars: 0,
    dialogueCharTimer: 0,
    onDialogueComplete: null,

    keys: { up: false, down: false, left: false, right: false, run: false }
  };

  let onSceneChangeCb = null;
  let onOpenInviteCb = null;
  let onOpenPhotoCb = null;
  let onOpenPokedexCb = null;
  let onOpenTravelMapCb = null;
  let onOpenBlessingsCb = null;
  let onOpenVideoCb = null;

  function cfg() {
    return window.WEDDING_CONFIG;
  }

  // 自动按 10px GBA 大号像素字、每页最多 2 行智能分页，确保绝不缩小字体、绝不截断、说完所有字才弹照片/切关！
  function paginateDialogueLines(rawLines) {
    const arr = Array.isArray(rawLines) ? rawLines : [rawLines];
    if (!ctx) return arr;
    ctx.save();
    ctx.font = "10px 'Microsoft YaHei', 'PingFang SC', sans-serif";
    const maxW = 204;
    const pages = [];
    for (const raw of arr) {
      const str = String(raw || "");
      const wrapped = [];
      let cur = "";
      for (const ch of str) {
        if (ctx.measureText(cur + ch).width > maxW) {
          wrapped.push(cur);
          cur = ch;
        } else {
          cur += ch;
        }
      }
      if (cur) wrapped.push(cur);
      if (wrapped.length <= 2) {
        pages.push(str);
      } else {
        for (let i = 0; i < wrapped.length; i += 2) {
          pages.push(wrapped.slice(i, i + 2).join(""));
        }
      }
    }
    ctx.restore();
    return pages;
  }

  function startDialogue(lines, onComplete = null) {
    state.dialogueQueue = paginateDialogueLines(lines);
    state.dialogueIndex = 0;
    state.dialogueChars = 0;
    state.dialogueCharTimer = 0;
    state.onDialogueComplete = onComplete;
    state.tapTarget = null;
  }

  function isDialogueActive() {
    return state.dialogueQueue.length > 0;
  }

  function advanceDialogue() {
    if (!isDialogueActive()) return;
    const current = state.dialogueQueue[state.dialogueIndex];
    if (state.dialogueChars < current.length) {
      state.dialogueChars = current.length;
      return;
    }
    window.gbaAudio.sfxConfirm();
    state.dialogueIndex++;
    if (state.dialogueIndex >= state.dialogueQueue.length) {
      const cb = state.onDialogueComplete;
      state.dialogueQueue = [];
      state.dialogueIndex = 0;
      state.onDialogueComplete = null;
      if (cb) cb();
    } else {
      state.dialogueChars = 0;
    }
  }

  function spawnHearts(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        type: "heart",
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.35 - Math.random() * 0.5,
        life: 60 + Math.random() * 45
      });
    }
  }

  function spawnFirework(x, y) {
    const colors = ["#FF5252", "#FFD740", "#FF80AB", "#69F0AE", "#40C4FF", "#FFFFFF"];
    const baseCol = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      const spd = 0.6 + Math.random() * 1.1;
      state.particles.push({
        type: "spark",
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 3 === 0 ? "#FFFFFF" : baseCol,
        life: 32 + Math.random() * 18
      });
    }
    window.gbaAudio.sfxFirework();
  }

  function spawnPetal() {
    state.particles.push({
      type: "petal",
      x: Math.random() * W,
      y: -4,
      vx: -0.25 - Math.random() * 0.25,
      vy: 0.35 + Math.random() * 0.35,
      life: 240
    });
  }

  function transitionTo(sceneName) {
    if (state.fadeDir !== 0) return;
    state.nextScene = sceneName;
    state.fadeDir = 1;
    state.tapTarget = null;
  }

  function loadScene(sceneName) {
    state.scene = sceneName;
    state.particles = [];
    state.bubbles = [];
    state.dialogueQueue = [];
    state.tapTarget = null;
    state.chestOpened = false;
    state.roommateTalked = false;
    state.brotherTalked = false;
    state.candyPopped = false;
    state.fujiStage = "free";
    state.battle = null;
    state.weddingCelebrating = false;

    if (sceneName === "title") {
      // 封面 & 第1关：Nothing On You（开场 0 秒直接进副歌，青春活力！）
      window.gbaAudio.playBgm("ch1");
    } else if (sceneName === "ch1") {
      // 高中校园：穿校服！（无缝延续 Nothing On You）
      state.player = { role: "groom", x: 24, y: 94, dir: "right", frame: 0, moveTimer: 0, outfit: "campus", pose: "walk" };
      state.partner = { role: "bride", x: 194, y: 92, dir: "left", frame: 0, outfit: "campus", pose: "walk" };
      window.gbaAudio.playBgm("ch1");
      if (cfg().chapters.ch1.preDialogue) startDialogue(cfg().chapters.ch1.preDialogue);
    } else if (sceneName === "chUni") {
      // 大学时光 · 朝暮相伴（平滑过渡到 Nothing Compares To You 副歌！）
      state.player = { role: "groom", x: 22, y: 102, dir: "right", frame: 0, moveTimer: 0, outfit: "travel", pose: "walk" };
      state.partner = { role: "bride", x: 186, y: 98, dir: "left", frame: 0, outfit: "travel", pose: "walk" };
      window.gbaAudio.playBgm("uni");
      if (cfg().chapters.chUni.preDialogue) startDialogue(cfg().chapters.chUni.preDialogue);
    } else if (sceneName === "ch2") {
      // 山海旅行：平滑过渡到 blue (with MINNIE)！
      state.player = { role: "groom", x: 24, y: 98, dir: "right", frame: 0, moveTimer: 0, outfit: "travel", pose: "walk" };
      state.partner = { role: "bride", x: 194, y: 96, dir: "left", frame: 0, outfit: "travel", pose: "walk" };
      window.gbaAudio.playBgm("ch2");
      if (cfg().chapters.ch2.preDialogue) startDialogue(cfg().chapters.ch2.preDialogue);
    } else if (sceneName === "ch3") {
      // 富士山湖畔求婚：平滑过渡到求婚视频原声高潮版！
      state.player = { role: "groom", x: 28, y: 122, dir: "right", frame: 0, moveTimer: 0, outfit: "fuji", pose: "walk" };
      state.partner = { role: "bride", x: 124, y: 120, dir: "up", frame: 0, outfit: "fuji", pose: "photo" };
      window.gbaAudio.playBgm("ch3");
      startDialogue(cfg().chapters.ch3.preDialogue);
    } else if (sceneName === "chEng") {
      // 2027.10.01 中秋佳节订婚宴 · 良缘初定（新娘穿专属正红订婚礼服长裙 + 911 - I Do 副歌！）
      state.player = { role: "groom", x: 26, y: 100, dir: "right", frame: 0, moveTimer: 0, outfit: "wedding", pose: "walk" };
      state.partner = { role: "bride", x: 190, y: 98, dir: "left", frame: 0, outfit: "eng", pose: "walk" };
      window.gbaAudio.playBgm("eng");
      if (cfg().chapters.chEng.preDialogue) startDialogue(cfg().chapters.chEng.preDialogue);
    } else if (sceneName === "ch4") {
      // 星空礼宴一楼银杏厅：平滑过渡到 Darin - Can't Stop Love 副歌！
      state.player = { role: "groom", x: 112, y: 126, dir: "up", frame: 0, moveTimer: 0, outfit: "wedding", pose: "walk" };
      state.partner = { role: "bride", x: 112, y: 34, dir: "down", frame: 0, outfit: "wedding", pose: "walk" };
      window.gbaAudio.playBgm("ch4");
      if (cfg().chapters.ch4.preDialogue) startDialogue(cfg().chapters.ch4.preDialogue);
    }

    if (onSceneChangeCb) onSceneChangeCb(sceneName);
  }

  // ===== 富士山求婚前 10 秒经典 GBA 宝可梦趣味对战彩蛋（借鉴 FireRed-RPG） =====
  const BATTLE_STEPS = [
    { msg: "野生的【求婚紧张感 Lv.99】突然跳了出来！", hp: 100, shake: 0, captured: false },
    { msg: "林小满使出了绝招【单膝跪地】！效果拔群！", hp: 45, shake: 20, captured: false },
    { msg: "林小满亮出了【永恒誓约钻戒】！会心一击！！", hp: 0, shake: 26, captured: false },
    { msg: "苏晴发动必杀技【我愿意】！丢出爱心精灵球——叮！收服成功！", hp: 0, shake: 0, captured: true }
  ];

  function startProposalBattle() {
    window.gbaAudio.sfxAlert();
    state.fujiStage = "battle";
    state.battle = {
      step: 0,
      enemyHp: 100,
      targetHp: 100,
      enemyShake: 0,
      ballShake: 0,
      captured: false,
      message: BATTLE_STEPS[0].msg
    };
  }

  function advanceBattle() {
    if (!state.battle) return;
    state.battle.step++;
    if (state.battle.step >= BATTLE_STEPS.length) {
      state.battle = null;
      runFujiProposalCutscene();
      return;
    }
    const st = BATTLE_STEPS[state.battle.step];
    state.battle.targetHp = st.hp;
    state.battle.enemyShake = st.shake;
    state.battle.captured = st.captured;
    state.battle.ballShake = st.captured ? 30 : 0;
    state.battle.message = st.msg;
    if (st.captured) {
      window.gbaAudio.sfxItemGet();
    } else if (st.shake > 0) {
      window.gbaAudio.sfxFirework();
    } else {
      window.gbaAudio.sfxConfirm();
    }
  }

  function runFujiProposalCutscene() {
    const ch3 = cfg().chapters.ch3;
    state.fujiStage = "shoulder";
    state.player.x = 108;
    state.player.y = 120;
    state.player.dir = "up";

    startDialogue(ch3.shoulderDialogue, () => {
      state.fujiStage = "kneel";
      state.player.x = 92;
      state.player.y = 122;
      state.player.pose = "kneel";

      state.bubbles.push({ x: state.partner.x, y: state.partner.y, kind: "alert", ttl: 120 });
      window.gbaAudio.sfxAlert();

      setTimeout(() => {
        state.fujiStage = "alert";
        state.partner.dir = "left";
        state.partner.pose = "surprised";
        spawnHearts(112, 118, 12);

        startDialogue(ch3.proposalDialogue.slice(0, 3), () => {
          state.fujiStage = "ring";
          window.gbaAudio.sfxItemGet();
          spawnHearts(112, 114, 18);

          startDialogue([ch3.proposalDialogue[3]], () => {
            state.fujiStage = "celebrate";
            state.player.x = 104;
            state.player.y = 120;
            state.player.dir = "down";
            state.player.pose = "celebrate";
            state.partner.x = 124;
            state.partner.y = 120;
            state.partner.dir = "down";
            state.partner.pose = "celebrate";
            spawnHearts(114, 108, 22);

            startDialogue(ch3.proposalDialogue.slice(4), () => {
              // 像素求婚欢呼结束 -> 先播放真实「日本富士山求婚现场原版视频」-> 看完弹出求婚成功戒指合照 -> 进入第 5 关「良缘初定」！
              const showFujiPhoto = () => {
                if (onOpenPhotoCb) {
                  onOpenPhotoCb({ category: "fuji", title: "富士山求婚纪念", onClose: () => transitionTo("chEng") });
                } else {
                  transitionTo("chEng");
                }
              };
              if (onOpenVideoCb) {
                onOpenVideoCb(showFujiPhoto);
              } else {
                showFujiPhoto();
              }
            });
          });
        });
      }, 650);
    });
  }

  function clampPlayer(nx, ny) {
    if (state.scene === "ch1") {
      nx = Math.max(12, Math.min(212, nx));
      ny = Math.max(70, Math.min(126, ny));
    } else if (state.scene === "chUni") {
      nx = Math.max(12, Math.min(212, nx));
      ny = Math.max(76, Math.min(126, ny));
    } else if (state.scene === "ch2") {
      nx = Math.max(12, Math.min(212, nx));
      ny = Math.max(62, Math.min(128, ny));
    } else if (state.scene === "ch3") {
      nx = Math.max(12, Math.min(212, nx));
      ny = Math.max(114, Math.min(134, ny));
    } else if (state.scene === "chEng") {
      nx = Math.max(14, Math.min(212, nx));
      ny = Math.max(78, Math.min(128, ny));
    } else if (state.scene === "ch4") {
      // 可自由逛左下角喜糖礼物台、找右侧弟弟听彩蛋、再走上红毯中央花门舞台！
      nx = Math.max(22, Math.min(182, nx));
      ny = Math.max(36, Math.min(134, ny));
    }
    return { x: nx, y: ny };
  }

  function handleActionA() {
    window.gbaAudio.ensureCtx();

    if (state.scene === "title") {
      window.gbaAudio.sfxConfirm();
      transitionTo("ch1");
      return;
    }

    if (state.battle) {
      advanceBattle();
      return;
    }

    if (isDialogueActive()) {
      advanceDialogue();
      return;
    }

    const p = state.player;
    const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

    if (state.scene === "ch1") {
      // 0. 发光红白精灵球（童年时光胶囊）-> 打开宝可梦成长进化图鉴！
      if (dist(p.x, p.y, 52, 102) < 30) {
        window.gbaAudio.sfxItemGet();
        spawnHearts(56, 100, 10);
        startDialogue([
          "发现了路边闪闪发光的【童年精灵球】！",
          "原来在 2017 年相遇之前，这两个小朋友早就可爱得不行了——开启主角成长进化图鉴！"
        ], () => {
          if (onOpenPokedexCb) onOpenPokedexCb("groom");
        });
        return;
      }
      // 1. 路牌（2017高一宿舍初遇）
      if (dist(p.x, p.y, 76, 76) < 28) {
        window.gbaAudio.sfxConfirm();
        startDialogue(cfg().chapters.ch1.signText);
        return;
      }
      // 2. 室友 NPC（2019 梦话大爆料！）
      if (dist(p.x, p.y, state.roommate.x, state.roommate.y) < 28) {
        state.roommateTalked = true;
        window.gbaAudio.sfxAlert();
        state.bubbles.push({ x: state.roommate.x, y: state.roommate.y, kind: "alert", ttl: 90 });
        startDialogue(cfg().chapters.ch1.roommateDialogue);
        return;
      }
      // 3. 苏晴互动（触发专属怒气口头禅「林小满！！！神经病！！！」-> 2020.09.01 在一起！）
      if (dist(p.x, p.y, state.partner.x, state.partner.y) < 32) {
        window.gbaAudio.sfxAlert();
        state.bubbles.push({ x: state.partner.x, y: state.partner.y, kind: "angry", ttl: 160 });
        const lines = state.roommateTalked
          ? cfg().chapters.ch1.angryCatchphrase
          : [...cfg().chapters.ch1.roommateDialogue, ...cfg().chapters.ch1.angryCatchphrase];
        startDialogue(lines, () => {
          window.gbaAudio.sfxItemGet();
          spawnHearts(state.partner.x, state.partner.y, 16);
          transitionTo("chUni");
        });
        return;
      }
    } else if (state.scene === "chUni") {
      // 1. 左侧考场等候长椅（导游证 & 初会证）
      if (dist(p.x, p.y, 40, 80) < 32) {
        window.gbaAudio.sfxConfirm();
        spawnHearts(40, 74, 8);
        startDialogue(cfg().chapters.chUni.examDialogue);
        return;
      }
      // 2. 喷泉旁蓝白格子毕业大编织袋（弹出 P1 送回校 + P3 毕业扛书照！）
      if (dist(p.x, p.y, 101, 93) < 32) {
        window.gbaAudio.sfxItemGet();
        spawnHearts(101, 88, 12);
        startDialogue(cfg().chapters.chUni.bagDialogue, () => {
          if (onOpenPhotoCb) {
            onOpenPhotoCb({
              customList: [
                { src: "./assets/photos/uni_fountain.jpg", tag: "大学 · 送校背影", caption: "只要有空就会见面、背着熊猫挂件包送我去学校的靠谱背影！" },
                { src: "./assets/photos/uni_grad_bag.jpg", tag: "大学 · 陪考陪毕业", caption: "毕业时默默帮我扛起塞满专业教材的大编织袋，两个人一起奋斗攒钱准备看世界！" }
              ],
              title: "大学朝暮 · 奋斗与陪伴"
            });
          }
        });
        return;
      }
      // 3. 右侧银杏爱心旁的苏晴（弹出 P2 银杏爱心牵手照 -> 进第 3 关山海足迹！）
      if (dist(p.x, p.y, state.partner.x, state.partner.y) < 34) {
        window.gbaAudio.sfxItemGet();
        spawnHearts(state.partner.x, state.partner.y, 16);
        startDialogue(cfg().chapters.chUni.meetDialogue, () => {
          if (onOpenPhotoCb) {
            onOpenPhotoCb({
              customList: [
                { src: "./assets/photos/uni_ginkgo_heart.jpg", tag: "大学 · 金秋银杏爱心", caption: "金秋银杏叶拼成的爱心，两双小白鞋十指紧扣——出发去看山看海吧！" }
              ],
              title: "朝暮相伴 · 银杏之约",
              onClose: () => transitionTo("ch2")
            });
          } else {
            transitionTo("ch2");
          }
        });
        return;
      }
    } else if (state.scene === "ch2") {
      // 旅行回忆宝箱 -> 打开第 2 关专属互动「山海恋爱足迹地图」（精准居中于海滨半圆观景台！）
      if (dist(p.x, p.y, 112, 74) < 30) {
        state.chestOpened = true;
        window.gbaAudio.sfxItemGet();
        spawnHearts(118, 76, 12);
        startDialogue(cfg().chapters.ch2.chestDialogue, () => {
          if (onOpenTravelMapCb) onOpenTravelMapCb();
        });
        return;
      }
      // 苏晴互动 -> 飞往富士山！
      if (dist(p.x, p.y, state.partner.x, state.partner.y) < 32) {
        state.bubbles.push({ x: state.partner.x, y: state.partner.y, kind: "angry", ttl: 90 });
        window.gbaAudio.sfxItemGet();
        spawnHearts(state.partner.x, state.partner.y, 14);
        startDialogue(cfg().chapters.ch2.meetDialogue, () => transitionTo("ch3"));
        return;
      }
    } else if (state.scene === "ch3" && state.fujiStage === "free") {
      if (dist(p.x, p.y, state.partner.x, state.partner.y) < 34) {
        window.gbaAudio.sfxConfirm();
        startProposalBattle();
        return;
      }
    } else if (state.scene === "chEng") {
      // 1. 左侧红丝绒甜品台「订婚全案手账」（他包办规划一切细节！）
      if (dist(p.x, p.y, 52, 82) < 34) {
        window.gbaAudio.sfxConfirm();
        spawnHearts(52, 74, 10);
        startDialogue(cfg().chapters.chEng.plannerDialogue);
        return;
      }
      // 2. 中央玫瑰木质迎宾画架（弹出 P4「这俩小孩今天订婚啦」2027.10.01 迎宾牌合影！）
      if (dist(p.x, p.y, 120, 78) < 32) {
        window.gbaAudio.sfxItemGet();
        spawnHearts(120, 70, 12);
        startDialogue(cfg().chapters.chEng.easelDialogue, () => {
          if (onOpenPhotoCb) {
            onOpenPhotoCb({
              customList: [
                { src: "./assets/photos/eng_easel.jpg", tag: "2027.10.01 · 农历中秋佳节", caption: "「这俩小孩今天订婚啦」——迎宾牌上印着小时候的萌照，全是他用心策划准备的！" }
              ],
              title: "良缘初定 · 订婚迎宾牌"
            });
          }
        });
        return;
      }
      // 3. 右侧红裙苏晴（弹出 P5 手持红囍 + P6 吾家有喜手幅 -> 进终章银杏大婚！）
      if (dist(p.x, p.y, state.partner.x, state.partner.y) < 34) {
        window.gbaAudio.sfxItemGet();
        spawnFirework(96, 44);
        spawnFirework(154, 48);
        spawnHearts(state.partner.x, state.partner.y, 18);
        startDialogue(cfg().chapters.chEng.meetDialogue, () => {
          if (onOpenPhotoCb) {
            onOpenPhotoCb({
              customList: [
                { src: "./assets/photos/eng_xi_hand.jpg", tag: "良缘初定 · 手持红囍", caption: "红金牡丹背景墙前，手持迷你红囍字高甜合影！" },
                { src: "./assets/photos/eng_banner.jpg", tag: "2027.10.01 · 吾家有喜", caption: "高举「吾家有喜 × 我们订婚啦」大红手幅，下一站奔向 2028.05.20 银杏大婚！" }
              ],
              title: "2027.10.01 · 良缘初定",
              onClose: () => transitionTo("ch4")
            });
          } else {
            transitionTo("ch4");
          }
        });
        return;
      }
    } else if (state.scene === "ch4") {
      // 互动 1：左下角精美喜糖与礼炮台 -> 礼炮绽放 + 播报流程后自动弹出「写给新人的祝福墙」！
      if (dist(p.x, p.y, 28, 126) < 34) {
        state.candyPopped = true;
        spawnFirework(34, 96);
        spawnFirework(52, 92);
        spawnHearts(30, 118, 12);
        startDialogue(cfg().chapters.ch4.candyDialogue, () => {
          if (onOpenBlessingsCb) onOpenBlessingsCb();
        });
        return;
      }
      // 互动 2：右侧弟弟（小舅子）专属新婚寄语 + 2012.06.01 童年彩蛋照！
      if (dist(p.x, p.y, state.brother.x, state.brother.y) < 30) {
        state.brotherTalked = true;
        window.gbaAudio.sfxItemGet();
        state.bubbles.push({ x: state.brother.x, y: state.brother.y, kind: "heart", ttl: 160 });
        spawnHearts(state.brother.x, state.brother.y, 16);
        startDialogue(cfg().chapters.ch4.brotherDialogue, () => {
          if (onOpenPhotoCb) {
            onOpenPhotoCb({
              customList: [{
                src: "./assets/childhood/brother_2011.jpg?v=2",
                tag: "姐弟珍藏彩蛋 · 2012.06.01",
                caption: "2011 年夏天姐姐抱着小小的我一起比耶；2027 年的今天，我把最棒的祝福送给出嫁的姐姐和姐夫！"
              }],
              title: "来自弟弟的新婚彩蛋"
            });
          }
        });
        return;
      }
      // 互动 3：走上红毯来到主仪式花门舞台开启盛大婚礼庆典！
      if (dist(p.x, p.y, state.partner.x, state.partner.y) < 36) {
        if (!state.weddingCelebrating) {
          state.weddingCelebrating = true;
          state.player.x = 104;
          state.player.y = 34;
          state.player.dir = "down";
          state.player.pose = "celebrate";
          state.partner.x = 122;
          state.partner.y = 34;
          state.partner.dir = "down";
          state.partner.pose = "celebrate";
          window.gbaAudio.sfxItemGet();
          [[52, 34], [188, 34], [84, 24], [156, 24], [120, 20]].forEach(([fx, fy], idx) => {
            setTimeout(() => spawnFirework(fx, fy), idx * 240);
          });
          spawnHearts(116, 32, 26);
          state.bubbles.push({ x: state.brother.x, y: state.brother.y, kind: "heart", ttl: 240 });
          startDialogue(cfg().chapters.ch4.ceremonyDialogue, () => {
            if (onOpenInviteCb) onOpenInviteCb();
          });
        } else {
          if (onOpenInviteCb) onOpenInviteCb();
        }
        return;
      }
    }
  }

  function handleActionB() {
    window.gbaAudio.ensureCtx();
    if (state.battle) {
      advanceBattle();
      return;
    }
    if (isDialogueActive()) {
      advanceDialogue();
      return;
    }
    if (state.scene !== "title") {
      // 自由探索时短按 B 键：原地撒一串可爱像素爱心 + 俏皮音效！
      window.gbaAudio.sfxConfirm();
      spawnHearts(state.player.x + 6, state.player.y + 4, 8);
    } else {
      window.gbaAudio.sfxCancel();
    }
  }

  function update(dt) {
    state.t += dt;

    if (state.fadeDir !== 0) {
      state.fade += state.fadeDir * 0.06;
      if (state.fade >= 1) {
        state.fade = 1;
        loadScene(state.nextScene);
        state.fadeDir = -1;
      } else if (state.fade <= 0) {
        state.fade = 0;
        state.fadeDir = 0;
      }
      return;
    }

    // 对战血条平滑掉血动画
    if (state.battle) {
      if (state.battle.enemyHp > state.battle.targetHp) {
        state.battle.enemyHp = Math.max(state.battle.targetHp, state.battle.enemyHp - 2.4);
      }
      if (state.battle.enemyShake > 0) state.battle.enemyShake--;
      if (state.battle.ballShake > 0) state.battle.ballShake--;
      return;
    }

    if (isDialogueActive()) {
      const current = state.dialogueQueue[state.dialogueIndex];
      if (state.dialogueChars < current.length) {
        state.dialogueCharTimer += dt;
        if (state.dialogueCharTimer >= 34) {
          state.dialogueCharTimer = 0;
          state.dialogueChars++;
          if (state.dialogueChars % 3 === 0) window.gbaAudio.sfxBlip();
        }
      }
    } else if (state.scene !== "title" && !(state.scene === "ch3" && state.fujiStage !== "free") && !state.weddingCelebrating) {
      let dx = 0;
      let dy = 0;
      // 经典宝可梦风速鞋：按住 B 键 / Shift 冲刺加速！
      const isRunning = state.keys.run;
      const speed = isRunning ? 2.55 : 1.5;
      if (state.keys.left) dx -= speed;
      if (state.keys.right) dx += speed;
      if (state.keys.up) dy -= speed;
      if (state.keys.down) dy += speed;

      if (dx !== 0 || dy !== 0) {
        state.tapTarget = null;
      } else if (state.tapTarget) {
        const vx = state.tapTarget.x - state.player.x;
        const vy = state.tapTarget.y - state.player.y;
        const d = Math.hypot(vx, vy);
        if (d < 4) {
          state.tapTarget = null;
          handleActionA();
        } else {
          dx = (vx / d) * speed;
          dy = (vy / d) * speed;
        }
      }

      if (dx !== 0 || dy !== 0) {
        if (Math.abs(dx) >= Math.abs(dy)) {
          state.player.dir = dx < 0 ? "left" : "right";
        } else {
          state.player.dir = dy < 0 ? "up" : "down";
        }
        const next = clampPlayer(state.player.x + dx, state.player.y + dy);
        state.player.x = next.x;
        state.player.y = next.y;
        state.player.moveTimer += dt;
        // 冲刺时脚步帧更快，且脚底冒出小白跑步扬尘！
        if (isRunning && Math.random() < 0.35) {
          state.particles.push({
            type: "spark",
            x: state.player.x + 8 + (Math.random() - 0.5) * 6,
            y: state.player.y + 20,
            vx: -dx * 0.15,
            vy: -0.25,
            color: "rgba(255,255,255,0.85)",
            life: 14
          });
        }
        if (state.player.moveTimer > (isRunning ? 48 : 75)) {
          state.player.moveTimer = 0;
          state.player.frame = state.player.frame >= 8 ? 1 : state.player.frame + 1;
        }
      } else {
        state.player.frame = 0;
      }
    }

    if (state.scene === "ch2" && Math.random() < 0.08) spawnPetal();
    if (state.scene === "ch4" && Math.random() < 0.09) spawnPetal();
    if (state.scene === "ch4" && state.weddingCelebrating && Math.random() < 0.035) {
      spawnFirework(36 + Math.random() * 168, 22 + Math.random() * 55);
    }

    state.bubbles = state.bubbles.filter((b) => --b.ttl > 0);
    state.particles.forEach((pt) => {
      pt.x += pt.vx;
      pt.y += pt.vy;
      if (pt.type === "spark") pt.vy += 0.025;
      pt.life--;
    });
    state.particles = state.particles.filter((pt) => pt.life > 0);
  }

  function render() {
    const P = window.PixelArt;
    const t = state.t;

    if (state.battle) {
      P.drawPokemonBattle(ctx, state.battle, t);
      return;
    }

    if (state.scene === "title") renderTitle(P, t);
    else if (state.scene === "ch1") renderCh1(P, t);
    else if (state.scene === "chUni") renderChUni(P, t);
    else if (state.scene === "ch2") renderCh2(P, t);
    else if (state.scene === "ch3") renderCh3(P, t);
    else if (state.scene === "chEng") renderChEng(P, t);
    else if (state.scene === "ch4") renderCh4(P, t);

    state.particles.forEach((pt) => {
      if (pt.type === "heart") {
        P.rect(ctx, pt.x, pt.y, 2, 2, "#FF4081");
        P.rect(ctx, pt.x + 2, pt.y, 2, 2, "#FF4081");
        P.rect(ctx, pt.x + 1, pt.y + 1, 2, 2, "#FF80AB");
      } else if (pt.type === "petal") {
        P.rect(ctx, pt.x, pt.y, 3, 2, "#FFB3C6");
      } else if (pt.type === "spark") {
        P.rect(ctx, pt.x, pt.y, 2, 2, pt.color);
      }
    });

    state.bubbles.forEach((b) => P.drawBubble(ctx, b.x, b.y, b.kind));

    if (isDialogueActive()) {
      const fullText = state.dialogueQueue[state.dialogueIndex];
      const shown = fullText.slice(0, state.dialogueChars);
      P.drawDialogueBox(ctx, shown, state.dialogueChars >= fullText.length, t);
    }

    if (state.fade > 0) {
      ctx.fillStyle = `rgba(12, 16, 28, ${state.fade})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  let hdBannerEl = null;
  let hdDlgBoxEl = null;
  let hdDlgTextEl = null;
  let hdDlgArrowEl = null;
  let lastBannerText = "";
  let lastDlgText = "";

  function syncHdOverlay(bannerText, dlgText, showArrow, isBattle) {
    if (!hdBannerEl) {
      hdBannerEl = document.getElementById("hdLocationBanner");
      hdDlgBoxEl = document.getElementById("hdDialogueBox");
      hdDlgTextEl = document.getElementById("hdDialogueText");
      hdDlgArrowEl = document.getElementById("hdDialogueArrow");
    }
    if (hdBannerEl) {
      if (bannerText) {
        if (lastBannerText !== bannerText) {
          hdBannerEl.textContent = bannerText;
          lastBannerText = bannerText;
        }
        hdBannerEl.classList.add("show");
      } else {
        hdBannerEl.classList.remove("show");
      }
    }
    if (hdDlgBoxEl && hdDlgTextEl) {
      if (dlgText) {
        if (lastDlgText !== dlgText) {
          hdDlgTextEl.textContent = dlgText;
          lastDlgText = dlgText;
        }
        hdDlgBoxEl.classList.add("show");
        hdDlgBoxEl.classList.toggle("battle-theme", !!isBattle);
        if (hdDlgArrowEl) hdDlgArrowEl.style.visibility = showArrow ? "visible" : "hidden";
      } else {
        hdDlgBoxEl.classList.remove("show");
        lastDlgText = "";
      }
    }
  }

  function renderTitle(P, t) {
    P.drawMountFujiBackdrop(ctx, t);
    ctx.fillStyle = "rgba(18, 28, 52, 0.34)";
    ctx.fillRect(0, 0, W, H);

    P.rect(ctx, 20, 12, 200, 48, "#1D2C49");
    P.rect(ctx, 22, 14, 196, 44, "#FFFDF5");
    P.rect(ctx, 22, 14, 196, 4, "#E11D48");
    P.rect(ctx, 22, 54, 196, 4, "#2563EB");

    ctx.fillStyle = "#B71C1C";
    ctx.font = "bold 12px 'Microsoft YaHei', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(cfg().coupleTitle, W / 2, 32);

    ctx.fillStyle = "#334155";
    ctx.font = "bold 8px 'Microsoft YaHei', monospace";
    ctx.fillText("2028.05.20 · 星空礼宴一楼银杏厅", W / 2, 47);

    P.drawCharacter(ctx, 100, 96, { role: "groom", dir: "down", outfit: "wedding", frame: Math.floor(t / 450) % 2 });
    P.drawCharacter(ctx, 124, 96, { role: "bride", dir: "down", outfit: "wedding", frame: Math.floor(t / 450) % 2 });
    P.drawBubble(ctx, 113, 94, "heart");

    if (Math.floor(t / 480) % 2 === 0) {
      P.rect(ctx, 44, 134, 152, 16, "rgba(20, 28, 46, 0.88)");
      ctx.fillStyle = "#FFE082";
      ctx.font = "bold 9px 'Microsoft YaHei', sans-serif";
      ctx.fillText("▶ 按 A 键 / 点击屏幕 开始冒险", W / 2, 145);
    }
    ctx.textAlign = "left";
  }

  function renderCh1(P, t) {
    P.drawCampusBackdrop(ctx, t);
    P.drawSignpost(ctx, 76, 72);
    P.drawTimeCapsule(ctx, 52, 102);

    // 室友 NPC（头上冒惊叹号等你听爆料！）
    P.drawCharacter(ctx, state.roommate.x, state.roommate.y, { role: "roommate" });
    if (!state.roommateTalked) {
      P.drawBubble(ctx, state.roommate.x, state.roommate.y, "alert");
    }

    P.drawCharacter(ctx, state.partner.x, state.partner.y, state.partner);
    P.drawBubble(ctx, state.partner.x, state.partner.y, "heart");
    P.drawCharacter(ctx, state.player.x, state.player.y, state.player);

    P.drawLocationBanner(ctx, cfg().chapters.ch1.badge, cfg().chapters.ch1.title);
  }

  function renderChUni(P, t) {
    P.drawUniversityBackdrop(ctx, t);
    P.drawUniProps(ctx, t);

    P.drawCharacter(ctx, state.partner.x, state.partner.y, state.partner);
    P.drawBubble(ctx, state.partner.x, state.partner.y, "heart");
    P.drawCharacter(ctx, state.player.x, state.player.y, state.player);

    P.drawLocationBanner(ctx, cfg().chapters.chUni.badge, cfg().chapters.chUni.title);
  }

  function renderCh2(P, t) {
    P.drawTravelCoastBackdrop(ctx, t);

    P.drawChest(ctx, 112, 73, state.chestOpened);
    P.drawCharacter(ctx, state.partner.x, state.partner.y, state.partner);
    P.drawBubble(ctx, state.partner.x, state.partner.y, "heart");
    P.drawCharacter(ctx, state.player.x, state.player.y, state.player);

    P.drawLocationBanner(ctx, cfg().chapters.ch2.badge, cfg().chapters.ch2.title);
  }

  function renderCh3(P, t) {
    P.drawMountFujiBackdrop(ctx, t);
    P.drawCharacter(ctx, state.partner.x, state.partner.y, state.partner);
    P.drawCharacter(ctx, state.player.x, state.player.y, state.player);
    if (state.fujiStage === "free" && !isDialogueActive()) {
      P.drawBubble(ctx, state.partner.x, state.partner.y, "heart");
    }
    P.drawLocationBanner(ctx, cfg().chapters.ch3.badge, cfg().chapters.ch3.title);
  }

  function renderChEng(P, t) {
    P.drawEngagementBackdrop(ctx, t);
    P.drawEngagementProps(ctx, t);

    P.drawCharacter(ctx, state.partner.x, state.partner.y, state.partner);
    P.drawBubble(ctx, state.partner.x, state.partner.y, "heart");
    P.drawCharacter(ctx, state.player.x, state.player.y, state.player);

    P.drawLocationBanner(ctx, cfg().chapters.chEng.badge, cfg().chapters.chEng.title);
  }

  function renderCh4(P, t) {
    P.drawWeddingHallBackdrop(ctx, t);
    // 右侧弟弟（小舅子）专属彩蛋 NPC！
    P.drawCharacter(ctx, state.brother.x, state.brother.y, { role: "brother" });
    if (!state.brotherTalked) {
      P.drawBubble(ctx, state.brother.x, state.brother.y, "alert");
    }

    P.drawCharacter(ctx, state.partner.x, state.partner.y, state.partner);
    P.drawCharacter(ctx, state.player.x, state.player.y, state.player);
    if (!state.weddingCelebrating && !isDialogueActive()) {
      P.drawBubble(ctx, state.partner.x, state.partner.y, "heart");
    }
    P.drawLocationBanner(ctx, cfg().chapters.ch4.badge, cfg().chapters.ch4.title);
  }

  let lastTs = 0;
  function loop(ts) {
    const dt = Math.min(50, ts - lastTs || 16);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function init(canvasEl, callbacks = {}) {
    canvas = canvasEl;
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    onSceneChangeCb = callbacks.onSceneChange;
    onOpenInviteCb = callbacks.onOpenInvite;
    onOpenPhotoCb = callbacks.onOpenPhoto;
    onOpenPokedexCb = callbacks.onOpenPokedex;
    onOpenTravelMapCb = callbacks.onOpenTravelMap;
    onOpenBlessingsCb = callbacks.onOpenBlessings;
    onOpenVideoCb = callbacks.onOpenVideo;

    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", " "].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") state.keys.up = true;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") state.keys.down = true;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = true;
      if (e.key === "Enter" || e.key === " " || e.key === "z" || e.key === "Z") handleActionA();
      if (e.key === "Shift") state.keys.run = true;
      if (e.key === "x" || e.key === "X" || e.key === "Escape") {
        state.keys.run = true;
        handleActionB();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") state.keys.up = false;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") state.keys.down = false;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.right = false;
      if (e.key === "Shift" || e.key === "x" || e.key === "X") state.keys.run = false;
    });

    canvas.addEventListener("pointerdown", (e) => {
      window.gbaAudio.ensureCtx();
      if (state.scene === "title" || state.battle || isDialogueActive()) {
        handleActionA();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const gx = ((e.clientX - rect.left) / rect.width) * W - 8;
      const gy = ((e.clientY - rect.top) / rect.height) * H - 10;
      state.tapTarget = clampPlayer(gx, gy);
    });

    loadScene("title");
    requestAnimationFrame(loop);
  }

  return {
    init,
    setKey(dir, pressed) {
      state.keys[dir] = pressed;
    },
    pressA: handleActionA,
    pressB: handleActionB,
    jumpTo(sceneName) {
      window.gbaAudio.ensureCtx();
      window.gbaAudio.sfxConfirm();
      transitionTo(sceneName);
    },
    getScene: () => state.scene
  };
})();
