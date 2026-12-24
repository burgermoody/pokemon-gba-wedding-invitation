/**
 * 林小满 ♥ 苏晴 · 全网实时共享祝福墙后端 (零依赖 Node.js)
 * 数据持久化存储于 /var/www/wedding-gba-data/blessings.json
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3001;
const DATA_DIR = "/var/www/wedding-gba-data";
const DATA_FILE = path.join(DATA_DIR, "blessings.json");
const MAX_ITEMS = 300;

const DEFAULT_BLESSINGS = [
  { author: "最爱你们的弟弟", text: "祝姐姐和姐夫新婚快乐！从2020.09.01到永远，一直甜下去，少喊几句神经病哈哈！", ts: 1734480000000 },
  { author: "高中爆料室友", text: "当年一句梦话直接牵出神仙爱情，祝林小满和苏晴百年好合，早生贵子！", ts: 1734480001000 },
  { author: "富士山见证者", text: "以富士山为证的浪漫太绝了！2027.2.9 星空礼宴银杏厅准时来搂席！", ts: 1734480002000 },
  { author: "亲友团代表", text: "佳偶天成，永结同心！祝两位主角开启最幸福的人生新冒险！", ts: 1734480003000 }
];

fs.mkdirSync(DATA_DIR, { recursive: true });

function readList() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (_) {}
  saveList(DEFAULT_BLESSINGS);
  return [...DEFAULT_BLESSINGS];
}

function saveList(list) {
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2), "utf8");
  fs.renameSync(tmp, DATA_FILE);
}

// 轻量每分钟 IP 限流（防恶意刷屏，正常亲友发祝福无感知）
const ipHits = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const arr = (ipHits.get(ip) || []).filter((t) => now - t < 60000);
  if (arr.length >= 12) return true;
  arr.push(now);
  ipHits.set(ip, arr);
  return false;
}

function cleanStr(s, maxLen) {
  return String(s || "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\x00-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "").split("?")[0];
  if (urlPath !== "/api/blessings") {
    return sendJson(res, 404, { ok: false, error: "Not found" });
  }

  if (req.method === "GET") {
    return sendJson(res, 200, { ok: true, list: readList() });
  }

  if (req.method === "POST") {
    const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
    if (isRateLimited(ip)) {
      return sendJson(res, 429, { ok: false, error: "发送太快啦，请稍等几秒再试~" });
    }

    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 4096) req.destroy();
    });
    req.on("end", () => {
      try {
        const body = JSON.parse(raw || "{}");
        const text = cleanStr(body.text, 80);
        const author = cleanStr(body.author, 16) || "匿名亲友";
        if (!text) {
          return sendJson(res, 400, { ok: false, error: "请先写一句祝福再提交哦~" });
        }
        const list = readList();
        list.unshift({ author, text, ts: Date.now() });
        const trimmed = list.slice(0, MAX_ITEMS);
        saveList(trimmed);
        return sendJson(res, 200, { ok: true, list: trimmed });
      } catch (_) {
        return sendJson(res, 400, { ok: false, error: "请求格式无效" });
      }
    });
    return;
  }

  return sendJson(res, 405, { ok: false, error: "Method not allowed" });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Wedding Blessings API listening on 127.0.0.1:${PORT}`);
});
