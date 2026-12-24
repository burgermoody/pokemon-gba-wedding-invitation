/**
 * =========================================================================
 *  Pokémon GBA Style Wedding RPG — 全局配置文件 (config.js)
 *  只需修改这一个文件 + 替换 assets/photos/ 里的图片，即可定制属于你们的婚礼请柬！
 * =========================================================================
 */

window.WEDDING_CONFIG = {
  // ===== 1. 新人信息 =====
  groomName: "林小满",
  brideName: "苏晴",
  brideNick: "晴晴",
  coupleTitle: "林小满 ♥ 苏晴",
  subtitle: "POKÉMON GBA STYLE · 2028.05.20",
  loveStartDate: "2020-05-20",

  // ===== 2. 婚礼时间与地点（支持高德 + 百度双导航） =====
  wedding: {
    dateText: "2028年5月20日",
    lunarText: "农历四月廿六 · 星期六",
    isoDate: "2028-05-20T11:30:00+08:00",
    restaurant: "星空礼宴艺术中心",
    hall: "一楼 · 银杏厅",
    address: "示例市幸福大道 520 号星空礼宴",
    mapUrl: "https://uri.amap.com/search?keyword=%E5%B9%B8%E7%A6%8F%E5%A4%A7%E9%81%93520%E5%8F%B7",
    baiduMapUrl: "https://api.map.baidu.com/geocoder?address=%E5%B9%B8%E7%A6%8F%E5%A4%A7%E9%81%93520%E5%8F%B7&output=html&src=webapp.wedding",
    schedule: [
      { time: "10:00", label: "婚礼迎宾" },
      { time: "10:30", label: "婚礼合影" },
      { time: "11:30", label: "婚礼仪式" },
      { time: "12:00", label: "开席赴宴" }
    ],
    contactNote: "温馨提示：现场无固定桌号，抵达「星空礼宴一楼 · 银杏厅」即可自由入席~"
  },

  // ===== 3. 你的线上网址（用于生成专属囍字二维码与邀请海报） =====
  shareUrl: "https://your-wedding-domain.example.com",

  // ===== 4. 完整 6 关爱情故事剧情（可自由改写成你们的真实故事！） =====
  chapters: {
    ch1: {
      badge: "CHAPTER 01 · 校园初遇",
      title: "校园梦话 · 心动起点",
      locationTag: "高中校园 · 宿舍与教学楼",
      objective: "先去看看童年精灵球与水豚室友，再去找苏晴开启故事（按 A 键）",
      preDialogue: [
        "九月的阳光洒满高中校园，命运的齿轮在这一刻悄悄转动……",
        "先看看路边发光的童年精灵球与水豚室友，再去前方找苏晴吧！"
      ],
      signText: [
        "【青春回忆档案】",
        "高一新生报到那天，在校园里的一眼惊鸿，留下了最难忘的初印象！",
        "高二分班后，命运终于让两人成为了同班同学！"
      ],
      roommateDialogue: [
        "【水豚室友紧急爆料！！】",
        "「哈哈哈你们知道吗？有一晚林小满做梦说梦话——」",
        "「他居然大喊：『苏晴，我们来玩点有意思的！』全宿舍都听见了！」",
        "室友们公开调侃后，一段藏不住的青春爱情就此引爆……"
      ],
      angryCatchphrase: [
        "苏晴头顶冒出怒气：「林小满！！！你才呆呢！！！」",
        "嘴上说着嫌弃，心里却早就悄悄甜开了花……",
        "2020 年 5 月 20 日，林小满与苏晴正式在一起啦！",
        "获得了关键道具：【校园定情徽章】！（即将开启大学篇章：朝暮相伴）"
      ]
    },
    chUni: {
      badge: "CHAPTER 02 · 大学时光",
      title: "朝暮相伴 · 并肩逐梦",
      locationTag: "大学喷泉广场 · 银杏林荫道",
      objective: "看看考场等候长椅与毕业大编织袋，再走到银杏爱心旁的苏晴身边（按 A 键）",
      preDialogue: [
        "转眼步入大学时光，金秋的银杏叶落满喷泉广场——只要有空，他们总会奔赴相见。",
        "逛逛左侧考场等候长椅与喷泉旁的毕业编织袋，再走向银杏爱心旁的苏晴吧！"
      ],
      examDialogue: [
        "【考场外最安心的等候长椅】",
        "「大学只要一有空，我们就会见面，每次重要考试都是我在里面考，他在外面一直等我出来！」",
        "获得了温暖道具：【考场外的专属守护】！"
      ],
      bagDialogue: [
        "【毕业大编织袋 & 旅行存钱罐 ✨】",
        "从阳光喷泉广场送她回校，到毕业时默默扛起塞满专业教材的大编织袋……",
        "两个人一起努力奋斗、一点点攒下旅行基金，约定好一起去看看外面的世界！"
      ],
      meetDialogue: [
        "金黄色的银杏叶在脚下拼成了一颗大大的爱心，两人十指紧扣……",
        "「攒了这么久的旅行基金，我们出发去看山看海吧！」",
        "获得了关键道具：【金秋银杏爱心纪念章】！"
      ]
    },
    ch2: {
      badge: "CHAPTER 03 · 山海漫游",
      title: "山海足迹 · 看遍风景",
      locationTag: "全国山海十城足迹地图",
      objective: "打开海边观景台宝箱按序打卡足迹，再走到苏晴身边飞往雪山（按 A 键）",
      preDialogue: [
        "带着一起奋斗攒下的旅行基金，两人迎着橘子海落日，踏上了看遍山海的旅程……",
        "先打开观景台中央闪亮的宝箱按序打卡足迹地图，再和苏晴约定下一站吧！"
      ],
      chestDialogue: [
        "打开了【10 城山海恋爱足迹地图】！",
        "按 ① → ⑩ 顺次打卡每一座城市，最终抵达雪山站，揭晓下一关终极惊喜！"
      ],
      meetDialogue: [
        "苏晴笑着说：「和你一起走过这么多城市，每一张合照我都超喜欢！」",
        "林小满举起相机：「下一站，我们去清晨的雪山湖畔吧——我准备了个大惊喜！」",
        "获得了关键道具：【十城山海同行徽章】！"
      ]
    },
    ch3: {
      badge: "CHAPTER 04 · PROPOSAL",
      title: "雪山之约 · 永恒誓言",
      locationTag: "雪山湖畔 · 清晨日出",
      objective: "走到正在拍雪山的苏晴身旁，按 A 键触发宝可梦对战与求婚名场面！",
      preDialogue: [
        "清晨的雪山披着白雪，湖面像镜子一样映出雪山倒影。",
        "苏晴正举着手机专注地拍摄眼前的雪山美景……"
      ],
      shoulderDialogue: [
        "林小满悄悄走上前，轻轻揽住她的肩膀，一起望向远方的雪山。",
        "趁她还在回味美景的瞬间，他悄悄退后半步，单膝跪了下来……"
      ],
      proposalDialogue: [
        "！",
        "苏晴转过身，看到单膝跪地高举钻戒的他，瞬间捂住嘴红了眼眶！",
        "「苏晴女士，以雪山为证，往后余生，你愿意嫁给我吗？」",
        "她用力点头伸出手——闪亮的钻戒轻轻戴上了无名指！",
        "两人在雪山前紧紧相拥，随后牵起手，向世界高举双臂欢呼！",
        "获得了终极道具：【雪山永恒誓约之戒】！（下一站：良缘初定！）"
      ]
    },
    chEng: {
      badge: "CHAPTER 05 · ENGAGEMENT",
      title: "良缘初定 · 吾家有喜",
      locationTag: "红金牡丹厅 · 盛大订婚宴",
      objective: "翻看订婚手账与玫瑰迎宾画架，再走到红裙苏晴身边共举「吾家有喜」（按 A 键）",
      preDialogue: [
        "红金牡丹厅华灯初上，这一天属于「吾家有喜」。",
        "翻翻他独自策划的订婚手账与玫瑰迎宾画架，再走向红毯尽头一袭红裙的苏晴吧！"
      ],
      plannerDialogue: [
        "【发光的「订婚全案手账」✨】",
        "大到流程场地、小到迎宾牌与每一处现场布置，全都是他一个人默默用心规划负责的！",
        "被一个人稳稳托住、满心偏爱的感觉，真的太幸福了！"
      ],
      easelDialogue: [
        "【木质画架迎宾牌：这俩小孩今天订婚啦！】",
        "迎宾牌上印着小时候奶萌的两个小家伙——一路牵手走到了今天！"
      ],
      meetDialogue: [
        "红金牡丹背景墙前，一袭红裙的苏晴与黑西装的林小满并肩高举「吾家有喜 · 我们订婚啦」！",
        "红金礼花漫天绽放！获得了关键道具：【吾家有喜 · 订婚信物】！"
      ]
    },
    ch4: {
      badge: "FINAL CHAPTER · 2028.05.20",
      title: "银杏大婚 · 星空礼宴",
      locationTag: "星空礼宴一楼 · 银杏厅",
      objective: "逛逛喜糖礼炮台写祝福、找右侧奶龙听彩蛋，再走上花门舞台见证大婚（按 A 键）",
      preDialogue: [
        "终于等到这一天！2028 年 5 月 20 日，星空礼宴一楼·银杏厅鲜花满堂。",
        "先去左下角拉响礼炮写祝福、找右侧奶龙听彩蛋，再走上花门舞台见证大婚吧！"
      ],
      candyDialogue: [
        "嘭！嘭！礼炮拉响，获得了【星空礼宴喜糖礼盒】！",
        "2028年5月20日流程：10:00 迎宾 · 10:30 合影",
        "11:30 盛大婚礼仪式 · 12:00 准时开席赴宴！",
        "现场无固定桌号，抵达「一楼 · 银杏厅」即可自由入席哦~"
      ],
      brotherDialogue: [
        "【来自亲友/制作者的专属新婚彩蛋 ✨】",
        "「新婚快乐！！这份宝可梦像素小游戏是我亲手写代码给你们准备的新婚心意~」",
        "「从校园初遇到山海十城、雪山求婚和订婚宴，再到今天的婚礼殿堂——」",
        "「祝林小满和苏晴永远热恋、岁岁年年都幸福快乐！」"
      ],
      ceremonyDialogue: [
        "从校园初遇、朝暮相伴，到并肩攒钱走遍山海十城——",
        "雪山许下誓约、良缘初定……",
        "2028 年 5 月 20 日，林小满 ♥ 苏晴结婚啦！",
        "全场烟花绽放！诚挚邀请每一位亲友亲临星空礼宴一楼银杏厅，共同见证幸福！"
      ]
    }
  },

  // ===== 5. 精选回忆与婚纱照相册（替换 assets/photos/ 里的图片即可！） =====
  photos: [
    { src: "./assets/photos/demo_uni.jpg", category: "uni", tag: "① 大学 · 朝暮相伴", caption: "大学校园里的每一次送校、陪考与金秋银杏" },
    { src: "./assets/photos/demo_travel.jpg", category: "travel", tag: "② 山海 · 十城足迹", caption: "带着攒下的旅行基金，牵手看遍大江南北" },
    { src: "./assets/photos/demo_proposal.jpg", category: "fuji", tag: "③ 雪山 · 永恒求婚", caption: "清晨雪山湖畔，戴上永恒誓约之戒！" },
    { src: "./assets/photos/demo_engagement.jpg", category: "eng", tag: "④ 良缘初定 · 订婚宴", caption: "吾家有喜 · 满心偏爱的盛大订婚宴" },
    { src: "./assets/photos/demo_cover.jpg", category: "wedding", tag: "⑤ 婚纱照 · 经典红底", caption: "经典红丝绒婚纱大片，执子之手与子偕老" },
    { src: "./assets/photos/demo_wedding.jpg", category: "wedding", tag: "⑥ 囍 · 2028.05.20 终章", caption: "林小满 ♥ 苏晴 · 我们结婚啦！" }
  ],

  // ===== 5.5 第 3 关宝箱专属：10 城山海恋爱足迹引导地图 =====
  travelMap: [
    { id: "chengdu", step: "①", shortName: "起点", name: "① 故事起点", x: 40, y: 66, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "一切浪漫从这里出发，也将回到这里举办大婚！" }] },
    { id: "xian", step: "②", shortName: "西安", name: "② 陕西 · 西安", x: 45, y: 53, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "翻山越岭登名山、古城墙夜骑！" }] },
    { id: "kaifeng", step: "③", shortName: "开封", name: "③ 河南 · 开封", x: 52, y: 56, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "中原古城欢乐打卡，笑声不断~" }] },
    { id: "changsha", step: "④", shortName: "长沙", name: "④ 湖南 · 长沙", x: 49, y: 72, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "打卡橘子洲头，最好的人就在身边！" }] },
    { id: "xiamen", step: "⑤", shortName: "厦门", name: "⑤ 福建 · 厦门", x: 59, y: 79, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "海滨晴空与橘子海日落，浪漫永不落幕~" }] },
    { id: "qingdao", step: "⑥", shortName: "青岛", name: "⑥ 山东 · 青岛", x: 58, y: 50, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "栈桥漫天海鸥与海港蓝调夜色！" }] },
    { id: "weihai", step: "⑦", shortName: "威海", name: "⑦ 山东 · 威海", x: 65, y: 47, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "吹着海风的电影感海岸大片！" }] },
    { id: "dalian", step: "⑧", shortName: "大连", name: "⑧ 辽宁 · 大连", x: 63, y: 38, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "金色落日余晖里牵起彼此的手！" }] },
    { id: "harbin", step: "⑨", shortName: "哈尔滨", name: "⑨ 黑龙江 · 哈尔滨", x: 69, y: 23, photos: [{ src: "./assets/photos/demo_travel.jpg", note: "一路向北打卡冰雪世界与老街！" }] },
    { id: "japan", step: "⑩", shortName: "雪山", name: "⑩ 雪山 · 终极浪漫站", x: 87, y: 47, isFinal: true, photos: [{ src: "./assets/photos/demo_proposal.jpg", note: "飞越山海抵达终极浪漫站——点击下方启程第 4 关求婚名场面！" }] }
  ],

  // ===== 6. 主角图鉴 · 宝可梦成长进化链 =====
  pokedex: {
    groom: {
      no: "No.001",
      name: "林小满",
      type: "属性：深情 / 搞笑担当",
      stages: [
        { lv: "LV.3 幼年形态", title: "软萌小幼崽", photos: [{ src: "./assets/childhood/demo_groom_kid.jpg", note: "替换为新郎小时候的萌照~" }] },
        { lv: "LV.8 成长形态", title: "阳光小少年", photos: [{ src: "./assets/childhood/demo_groom_kid.jpg", note: "替换为新郎童年成长照~" }] },
        { lv: "LV.26 最终形态", title: "帅气西装新郎 · 林小满", photos: [{ src: "./assets/photos/demo_cover.jpg", note: "进化完成！长成了深情守护她的帅气新郎！" }] }
      ]
    },
    bride: {
      no: "No.002",
      name: "苏晴",
      type: "属性：甜美 / 专治林小满",
      stages: [
        { lv: "LV.3 幼年形态", title: "软萌小宝贝", photos: [{ src: "./assets/childhood/demo_bride_kid.jpg", note: "替换为新娘小时候的萌照~" }] },
        { lv: "LV.15 青春形态", title: "甜心成长少女", photos: [{ src: "./assets/childhood/demo_bride_kid.jpg", note: "替换为新娘校园/毕业美照~" }] },
        { lv: "LV.26 最终形态", title: "绝美婚纱新娘 · 苏晴", photos: [{ src: "./assets/photos/demo_wedding.jpg", note: "进化完成！披上白纱的幸福新娘！" }] }
      ]
    }
  },

  // ===== 7. 长辈典雅请柬版文案 =====
  elderCard: {
    greeting: "诚挚邀请",
    poem: "良辰吉日，佳偶天成。林小满与苏晴谨定于 2028 年 5 月 20 日（农历四月廿六）在星空礼宴艺术中心一楼银杏厅举行婚礼庆典，敬备喜筵，恭候亲友光临，共襄盛举！",
    footerNote: "温馨提示：现场无固定桌号，抵达「星空礼宴一楼 · 银杏厅」后即可自由入席，12:00 准时开席！"
  }
};
