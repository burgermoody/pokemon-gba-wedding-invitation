# Poké-Wedding GBA · 宝可梦像素风婚礼电子请柬 RPG

> 一款零前端依赖、手机/电脑全端自适应的 **Game Boy Advance 宝可梦像素风互动婚礼电子请柬**。  
> 兼具 **长辈关怀模式（典雅请柬 + 一键双地图导航）** 与 **趣味闯关模式（6 大爱情剧情章节 + 彩蛋互动 + 祝福弹幕墙 + 专属喜帖海报生成）**。
>
> 🔗 **在线 Demo 体验**：https://burgermoody.github.io/pokemon-gba-wedding-invitation/

---

## ✨ 核心特性

- **双模式一键切换**：首屏自动引导选择 **「长辈关怀模式」**（大字清晰排版、婚礼流程时间轴、高德/百度双导航、一键复制地址）或 **「趣味闯关模式」**（完整 GBA 掌机壳 + 十字键/AB 键操控），进入后顶部随时切换。
- **6 大像素剧情章节**：
  1. **① 校园梦话**：高中/校园初遇 + 室友 NPC 互动
  2. **② 朝暮相伴**：大学银杏大道，陪伴与共同成长
  3. **③ 山海足迹**：全国/全球旅行打卡互动地图（顺序解锁，丝滑衔接下一关）
  4. **④ 富士山约**：雪山湖畔求婚名场面（支持嵌入求婚短视频过场）
  5. **⑤ 良缘初定**：订婚宴客厅互动与筹备回忆
  6. **⑥ 银杏大婚**：婚礼主舞台、喜糖台彩蛋、礼炮特效直达祝福墙
- **宝可梦成长图鉴（童年进化）**：支持展示新郎/新娘「幼年 → 青春 → 最终形态」三阶段照片与趣味属性。
- **高清婚纱相册 & 750×1220 专属喜帖海报**：支持手机长按保存带双喜「囍」二维码的电子邀请函海报。
- **双引擎音频系统**：
  - 开箱即用内置 **Web Audio 8-bit 像素芯片合成器**（无需任何音频文件即可播放复古 BGM 与交互音效）。
  - 支持自由放入你自己的 MP3 歌曲，每关独立无缝淡入淡出。
- **零依赖实时祝福墙后端**：附带单文件 Node.js 后端 [`server/blessings-server.js`](server/blessings-server.js)，支持全网宾客实时共享祝福；纯静态部署（如 GitHub Pages）时自动降级为本地 `localStorage` 存储，无需后端也可完整运行。

---

## 🚀 快速开始（本地预览）

本项目为纯原生 HTML / CSS / JavaScript，无需 `npm install` 或构建打包，开箱即用：

```bash
# 方式 1：使用 Python 内置服务器
python -m http.server 8080

# 方式 2：使用 Node.js
npx serve -l 8080
```

浏览器打开 `http://localhost:8080` 即可体验完整 Demo（默认使用虚构示例新人「林小满 ♥ 苏晴」与占位图）。

---

## 🎨 如何定制为你们的专属婚礼请柬

### 1. 修改全局配置（核心文件）
打开根目录的 [`config.js`](config.js)，按注释替换以下信息即可完成 90% 的定制：
- `couple`：新郎/新娘姓名、昵称、缩写
- `wedding`：婚礼公历/农历日期、酒店名称、宴会厅、详细地址、经纬度坐标（用于高德/百度导航）
- `timeline`：婚礼当日流程时间表
- `pokedex`：童年进化图鉴各阶段文案与照片路径
- `travelSpots`：第 3 关「山海足迹」旅行城市坐标、顺序与照片
- `album`：婚纱与成长相册照片列表
- `proposalVideo`：第 4 关求婚短视频路径（可选）

### 2. 替换照片素材
- 将你们的婚纱照、旅行照、订婚照放入 `assets/photos/`
- 将童年/青春照片放入 `assets/childhood/`
- 建议单张图片压缩至 **150KB–400KB**（宽 1080px 左右），保证微信内打开秒加载。

### 3. 添加自定义背景音乐（可选）
为避免版权问题，本仓库不包含商业 MP3 音乐，默认使用内置 8-bit 芯片合成音效。  
如需使用你们自己的 MP3，请将音频文件放入 `assets/audio/` 目录，详见 [`assets/audio/README.txt`](assets/audio/README.txt)。

### 4. 添加求婚短视频（可选）
将 10–30 秒竖屏/横屏 MP4 放入 `assets/video/fuji_proposal.mp4`（建议 ≤ 8MB），并在 `config.js` 中开启 `proposalVideo.enabled = true`，详见 [`assets/video/README.txt`](assets/video/README.txt)。

---

## 🌐 部署上线

### 方案 A：GitHub Pages（完全免费，纯静态）
1. Fork 本仓库，或将修改后的代码推送到你自己的 GitHub 仓库。
2. 进入仓库 **Settings → Pages**，在 **Branch** 中选择 `main` 分支根目录 `/ (root)` 并点击 **Save**。
3. 等待 1 分钟即可通过 `https://<你的用户名>.github.io/<仓库名>/` 访问并分享到微信。

### 方案 B：自有云服务器 + 实时共享祝福墙（Nginx + Node.js）
如需让所有宾客实时看到彼此提交的祝福：
1. 将静态文件部署到 Nginx 站点目录（如 `/var/www/wedding`）。
2. 启动零依赖祝福墙服务：
   ```bash
   node server/blessings-server.js
   ```
   （建议使用 `systemd` 或 `pm2` 守护进程，默认监听 `127.0.0.1:3001`）
3. 在 Nginx 配置中反向代理 `/api/blessings` 到 `http://127.0.0.1:3001/api/blessings`。

---

## 📂 目录结构

```text
.
├── index.html                 # 主页面（双模式入口 + GBA 掌机壳 + 弹窗容器）
├── config.js                  # ★ 核心配置文件（新人信息、地点、相册、剧情素材）
├── styles.css                 # GBA 掌机 UI 与长辈关怀模式样式
├── src/
│   ├── app.js                 # 业务逻辑、弹窗控制、地图打卡、海报生成、祝福墙
│   ├── engine.js              # Canvas 2D 像素 RPG 引擎与 6 大关卡场景脚本
│   ├── sprites.js             # 像素人物动画与 NPC 精灵渲染器
│   ├── audio.js               # 双引擎音频（MP3 平滑切歌 + Web Audio 8-bit 合成器）
│   └── qrcode.js              # 纯前端二维码生成器（支持中心「囍」字徽标）
├── server/
│   └── blessings-server.js    # 零依赖 Node.js 实时祝福墙接口
└── assets/
    ├── bg/                    # 6 大关卡像素场景背景 + 旅行地图底图
    ├── sprites/               # 4 方向像素行走精灵图与可爱 NPC
    ├── photos/                # 婚纱/旅行/订婚照片（默认含示例占位图）
    ├── childhood/             # 童年进化图鉴照片（默认含示例占位图）
    ├── audio/                 # 自定义 MP3 放置目录（见 README.txt）
    └── video/                 # 自定义求婚视频放置目录（见 README.txt）
```

---

## 📜 开源协议与素材致谢

- **源代码**：采用 [MIT License](LICENSE) 开源，欢迎自由修改、自用与二次创作。
- **角色像素精灵图 (`assets/sprites/`)**：部分 4 方向行走精灵图基于 [Universal LPC Spritesheet Character Generator](https://sanderfrenken.github.io/Universal-LPC-Spritesheet-Character-Generator/) 生成，遵循 **CC-BY-SA 3.0 / GPL 3.0** 协议，感谢开源像素画师社区的贡献。
- **自定义音乐与照片**：使用者自行添加的个人照片、视频及音乐版权归各自权利人所有。

祝每一对新人新婚快乐，百年好合！💍
