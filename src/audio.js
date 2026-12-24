/**
 * GBA Pokémon-style Web Audio Chiptune Synthesizer
 * 零外部音频依赖，秒开无延迟
 */
class GbaAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.bgmAudio = null; // 真实 MP3 背景音乐播放器
    this.fadeTimers = [];
    this.trackPositions = {}; // 记住每首歌的播放进度，来回切关无缝续播！
    this.currentTrack = null;
    this.step = 0;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
    } else if (this.currentTrack) {
      const t = this.currentTrack;
      this.currentTrack = null;
      this.playBgm(t);
    }
    return this.muted;
  }

  tone(freq, duration = 0.08, type = "square", volume = 0.06, delay = 0) {
    if (this.muted || !freq) return;
    this.ensureCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // 经典宝可梦对话打字音效
  sfxBlip() {
    this.tone(540 + Math.random() * 60, 0.035, "square", 0.028);
  }

  // 确认 / A键音效
  sfxConfirm() {
    this.tone(660, 0.06, "square", 0.05, 0);
    this.tone(880, 0.09, "square", 0.05, 0.05);
  }

  // 取消 / B键音效
  sfxCancel() {
    this.tone(440, 0.06, "square", 0.04, 0);
    this.tone(330, 0.08, "square", 0.04, 0.05);
  }

  // 经典宝可梦 "!" 惊叹音效
  sfxAlert() {
    this.tone(988, 0.07, "square", 0.07, 0);
    this.tone(1319, 0.14, "square", 0.07, 0.07);
  }

  // 获得徽章 / 戒指音效（经典胜利小段）
  sfxItemGet() {
    const notes = [523, 659, 784, 1047, 880, 1047];
    const times = [0, 0.09, 0.18, 0.27, 0.42, 0.52];
    const durs = [0.08, 0.08, 0.08, 0.14, 0.09, 0.28];
    notes.forEach((n, i) => {
      this.tone(n, durs[i], "square", 0.055, times[i]);
      this.tone(n / 2, durs[i], "triangle", 0.05, times[i]);
    });
  }

  // 经典「我是谁？！」宝可梦过场音效 + 原声 MP3 优先播放（找不到原声时自动降级语音合成）
  playWhosThatVoice(fallbackText = "我是谁？") {
    if (this.muted) return;
    const audio = new Audio("./assets/audio/whos_that_pokemon.mp3");
    audio.volume = 0.95;
    audio.play().catch(() => {
      // 如果还没放入原声 MP3，自动降级为 8-bit 过场音 + 语音合成
      this.sfxWhosThat();
      this.speak(fallbackText, 1.3, 1.15);
    });
  }

  sfxWhosThat() {
    this.tone(587, 0.09, "square", 0.055, 0);
    this.tone(784, 0.09, "square", 0.055, 0.1);
    this.tone(988, 0.22, "square", 0.06, 0.2);
  }

  speak(text, pitch = 1.25, rate = 1.12) {
    if (this.muted) return;
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "zh-CN";
        u.pitch = pitch;
        u.rate = rate;
        u.volume = 1;
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  // 经典 GBA 宝可梦进化旋律（先慢后快交替升调 + 最终光芒爆发）
  sfxEvolve() {
    const pattern = [
      [392, 0.00], [523, 0.22], [392, 0.44], [523, 0.64],
      [440, 0.82], [587, 0.98], [440, 1.13], [587, 1.26],
      [494, 1.38], [659, 1.49], [523, 1.59], [784, 1.68],
      [659, 1.76], [880, 1.84], [784, 1.92], [1047, 2.00]
    ];
    pattern.forEach(([f, t]) => {
      this.tone(f, 0.11, "square", 0.045, t);
      this.tone(f / 2, 0.12, "triangle", 0.04, t);
    });
  }

  // 烟花音效
  sfxFirework() {
    this.tone(1100 + Math.random() * 400, 0.06, "triangle", 0.035, 0);
    this.tone(720 + Math.random() * 300, 0.12, "sine", 0.03, 0.04);
  }

  fadeAudio(audioEl, fromVol, toVol, durationMs, onDone) {
    const steps = 16;
    const stepMs = Math.max(20, Math.round(durationMs / steps));
    let i = 0;
    try { audioEl.volume = Math.max(0, Math.min(1, fromVol)); } catch (_) {}
    const timer = setInterval(() => {
      i++;
      const v = fromVol + ((toVol - fromVol) * i) / steps;
      try { audioEl.volume = Math.max(0, Math.min(1, v)); } catch (_) {}
      if (i >= steps) {
        clearInterval(timer);
        if (onDone) onDone();
      }
    }, stepMs);
    this.fadeTimers.push(timer);
  }

  stopBgm(immediate = true) {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmAudio) {
      const oldAudio = this.bgmAudio;
      const oldTrack = this.currentTrack;
      this.bgmAudio = null;
      if (oldTrack && !isNaN(oldAudio.currentTime)) {
        this.trackPositions[oldTrack] = oldAudio.currentTime;
      }
      if (immediate) {
        try { oldAudio.pause(); } catch (_) {}
      } else {
        // 电影级平滑淡出（600ms），彻底告别生硬中断感！
        this.fadeAudio(oldAudio, oldAudio.volume || 0.45, 0, 600, () => {
          try { oldAudio.pause(); } catch (_) {}
        });
      }
    }
  }

  playBgm(trackName) {
    if (this.currentTrack === trackName && (this.bgmTimer || this.bgmAudio)) return;
    // 平滑淡出上一首背景音乐，不生硬硬切！
    this.stopBgm(false);
    this.currentTrack = trackName;
    if (this.muted) return;
    this.ensureCtx();
    this.step = 0;

    // 1. 优先尝试加载对应关卡的真实 MP3（assets/audio/bgm_<trackName>.mp3）
    const mp3 = new Audio(`./assets/audio/bgm_${trackName}.mp3?v=6`);
    mp3.loop = true;
    mp3.volume = 0.01;
    // 如果是回到之前听过的歌（如 blue），自动接着上次进度续播；第3关求婚高潮始终从头卡点播
    if (trackName !== "ch3" && this.trackPositions[trackName] > 0) {
      mp3.addEventListener("loadedmetadata", () => {
        try {
          if (this.trackPositions[trackName] < mp3.duration - 2) {
            mp3.currentTime = this.trackPositions[trackName];
          }
        } catch (_) {}
      }, { once: true });
    }
    this.bgmAudio = mp3;
    mp3.play().then(() => {
      // 新歌 800ms 丝滑淡入！
      if (!this.muted && this.bgmAudio === mp3) {
        this.fadeAudio(mp3, 0.01, 0.45, 800);
      }
    }).catch((err) => {
      if (this.currentTrack !== trackName || this.muted) return;
      if (err && err.name === "NotAllowedError") {
        const unlock = () => {
          window.removeEventListener("pointerdown", unlock);
          window.removeEventListener("keydown", unlock);
          if (!this.muted && this.bgmAudio === mp3 && this.currentTrack === trackName) {
            mp3.play().then(() => this.fadeAudio(mp3, 0.01, 0.45, 600)).catch(() => {});
          }
        };
        window.addEventListener("pointerdown", unlock, { once: true });
        window.addEventListener("keydown", unlock, { once: true });
        return;
      }
      this.bgmAudio = null;
      this.startChiptune(trackName);
    });
  }

  startChiptune(trackName) {
    // 音符频率表
    const N = {
      _: 0,
      C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392.0, A4: 440.0, B4: 493.9,
      C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784.0, A5: 880.0, B5: 987.8,
      C6: 1046.5,
      C3: 130.8, D3: 146.8, E3: 164.8, F3: 174.6, G3: 196.0, A3: 220.0, B3: 246.9
    };

    const tracks = {
      // 第 1 关（青春校园）：明快活泼的宝可梦真新镇校园风
      ch1: {
        tempo: 215,
        wave: "square",
        vol: 0.026,
        lead: [
          N.E5, N.G5, N.A5, N.G5, N.E5, N.D5, N.C5, N.D5,
          N.E5, N.G5, N.C6, N.B5, N.A5, N.G5, N.E5, N._,
          N.F5, N.A5, N.G5, N.E5, N.D5, N.F5, N.E5, N.C5,
          N.D5, N.E5, N.G5, N.E5, N.D5, N.C5, N.C5, N._
        ],
        bass: [
          N.C3, N.G3, N.C3, N.G3, N.A3, N.E3, N.A3, N.E3,
          N.F3, N.C4, N.G3, N.D4, N.C3, N.G3, N.C3, N._,
          N.F3, N.C4, N.E3, N.B3, N.D3, N.A3, N.C3, N.G3,
          N.G3, N.D4, N.G3, N.D4, N.C3, N.G3, N.C3, N._
        ]
      },
      // 第 2 关（山海旅行）：舒缓惬意的橘子海日落海风小调
      ch2: {
        tempo: 255,
        wave: "triangle",
        vol: 0.042,
        lead: [
          N.G5, N.E5, N.D5, N.E5, N.G5, N.A5, N.G5, N._,
          N.A5, N.G5, N.E5, N.D5, N.C5, N.D5, N.E5, N._,
          N.F5, N.E5, N.D5, N.C5, N.D5, N.E5, N.G5, N._,
          N.A5, N.C6, N.B5, N.A5, N.G5, N._, N._, N._
        ],
        bass: [
          N.F3, N.C4, N.A3, N.C4, N.G3, N.D4, N.B3, N.D4,
          N.E3, N.B3, N.G3, N.B3, N.A3, N.E4, N.C4, N.E4,
          N.D3, N.A3, N.F3, N.A3, N.G3, N.D4, N.B3, N.D4,
          N.C3, N.G3, N.E4, N.G3, N.C3, N._, N._, N._
        ]
      },
      // 第 3 关（富士山求婚）：深情温柔八音盒风
      ch3: {
        tempo: 300,
        wave: "triangle",
        vol: 0.045,
        lead: [
          N.E5, N.G5, N.C6, N.B5, N.A5, N.G5, N.E5, N._,
          N.F5, N.A5, N.G5, N.E5, N.D5, N._, N.E5, N._,
          N.E5, N.G5, N.C6, N.B5, N.A5, N.G5, N.A5, N.B5,
          N.C6, N._, N.G5, N.E5, N.C5, N._, N._, N._
        ],
        bass: [
          N.C3, N.G3, N.E4, N.G3, N.A3, N.E4, N.C4, N.E4,
          N.F3, N.C4, N.C3, N.G3, N.G3, N.D4, N.G3, N.D4,
          N.C3, N.G3, N.E4, N.G3, N.F3, N.C4, N.G3, N.D4,
          N.C3, N.G3, N.C4, N.G3, N.C3, N._, N._, N._
        ]
      },
      // 第 3 关趣味求婚对战：快节奏燃系 GBA 宝可梦对战风！
      battle: {
        tempo: 135,
        wave: "square",
        vol: 0.03,
        lead: [
          N.E5, N.E5, N.G5, N.E5, N.A5, N.G5, N.F5, N.E5,
          N.D5, N.D5, N.F5, N.D5, N.G5, N.F5, N.E5, N.D5,
          N.C5, N.E5, N.G5, N.C6, N.B5, N.A5, N.G5, N.F5,
          N.E5, N.G5, N.B5, N.G5, N.A5, N._, N.B5, N._
        ],
        bass: [
          N.A3, N.E3, N.A3, N.E3, N.A3, N.E3, N.A3, N.E3,
          N.G3, N.D3, N.G3, N.D3, N.G3, N.D3, N.G3, N.D3,
          N.F3, N.C3, N.F3, N.C3, N.G3, N.D3, N.G3, N.D3,
          N.E3, N.B3, N.E3, N.B3, N.A3, N.E3, N.A3, N._
        ]
      },
      // 第 4 关（星空礼宴 · 银杏厅婚礼）：喜庆庄重婚礼庆典进行曲风
      ch4: {
        tempo: 205,
        wave: "square",
        vol: 0.028,
        lead: [
          N.C5, N.F5, N.F5, N.F5, N.C5, N.G5, N.E5, N.F5,
          N.C5, N.F5, N.A5, N.G5, N.F5, N.E5, N.D5, N.E5,
          N.C5, N.F5, N.F5, N.F5, N.C5, N.G5, N.E5, N.F5,
          N.A5, N.G5, N.F5, N.E5, N.F5, N._, N.C6, N._
        ],
        bass: [
          N.F3, N.C4, N.F3, N.C4, N.C3, N.G3, N.C3, N.G3,
          N.D3, N.A3, N.A3, N.E4, N.F3, N.C4, N.G3, N.D4,
          N.F3, N.C4, N.F3, N.C4, N.C3, N.G3, N.C3, N.G3,
          N.F3, N.C4, N.C3, N.G3, N.F3, N.C4, N.F3, N._
        ]
      }
    };

    const song = tracks[trackName] || tracks.ch1;
    this.bgmTimer = setInterval(() => {
      if (this.muted) return;
      const idx = this.step % song.lead.length;
      const l = song.lead[idx];
      const b = song.bass[idx];
      if (l) this.tone(l, (song.tempo / 1000) * 0.85, song.wave, song.vol);
      if (b) this.tone(b, (song.tempo / 1000) * 0.9, "triangle", 0.032);
      this.step++;
    }, song.tempo);
  }
}

window.gbaAudio = new GbaAudio();
