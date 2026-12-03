const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const QRCode = require("qrcode");

const PORT = process.env.PORT || 3000;
const MAX = Number(process.env.MOTS_MAX ?? 0); // 0 = illimité (appareil partagé) · 1 = un mot par appareil
const KEY = process.env.ANIMATOR_KEY || crypto.randomBytes(6).toString("hex");
if (!process.env.ANIMATOR_KEY) console.log("ANIMATOR_KEY non définie. Clé temporaire :", KEY);

// ---------- stockage dans un fichier .json ----------
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "mots.json");
fs.mkdirSync(DATA_DIR, { recursive: true });

let words = []; // { pid, text, at }
try { words = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); } catch {}
const save = () => {
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(words, null, 2));
  fs.renameSync(tmp, DATA_FILE);
};

const send = (res, code, body, type = "application/json; charset=utf-8", headers = {}) => {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store", ...headers });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const file = (res, name, type = "text/html; charset=utf-8") =>
  send(res, 200, fs.readFileSync(path.join(__dirname, "public", name)), type);

const cookies = (req) =>
  Object.fromEntries((req.headers.cookie || "").split(";").map((c) => c.trim().split("=")).filter((p) => p[0]));
const isAnimator = (url) => {
  const k = url.searchParams.get("cle") || "";
  const a = Buffer.from(k), b = Buffer.from(KEY);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const baseUrl = (req) => {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  const proto = (req.headers["x-forwarded-proto"] || "http").split(",")[0];
  return `${proto}://${req.headers.host}`;
};
const readBody = (req) =>
  new Promise((resolve, reject) => {
    let d = "";
    req.on("data", (c) => { d += c; if (d.length > 2000) { reject(new Error("trop gros")); req.destroy(); } });
    req.on("end", () => resolve(d));
  });

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (req.method === "GET" && url.pathname === "/") return file(res, "participant.html");
    if (req.method === "GET" && url.pathname === "/sky.js") return file(res, "sky.js", "text/javascript; charset=utf-8");

    if (req.method === "POST" && url.pathname === "/api/mot") {
      const c = cookies(req);
      const pid = c.pid || crypto.randomBytes(12).toString("hex");
      const setCookie = { "Set-Cookie": `pid=${pid}; Path=/; Max-Age=86400; HttpOnly; SameSite=Lax` };
      if (MAX > 0 && words.filter((w) => w.pid === pid).length >= MAX) return send(res, 409, { erreur: "deja" }, undefined, setCookie);
      let text = "";
      try { text = String(JSON.parse(await readBody(req)).text || ""); } catch {}
      text = text.trim().replace(/\s+/g, " ").toLowerCase();
      if (!text || text.length > 30 || text.includes(" ")) return send(res, 400, { erreur: "invalide" }, undefined, setCookie);
      words.push({ pid, text, at: Date.now() });
      save();
      return send(res, 200, { ok: true }, undefined, setCookie);
    }

    if (url.pathname === "/animateur" && req.method === "GET")
      return isAnimator(url) ? file(res, "animateur.html") : send(res, 403, "Accès réservé à l'animateur.", "text/plain; charset=utf-8");

    if (url.pathname === "/api/mots") {
      if (!isAnimator(url)) return send(res, 403, { erreur: "interdit" });
      if (req.method === "GET") return send(res, 200, { mots: words.map((w) => w.text) });
      if (req.method === "DELETE") { words = []; save(); return send(res, 200, { ok: true }); }
    }

    if (req.method === "GET" && url.pathname === "/qr.png") {
      if (!isAnimator(url)) return send(res, 403, "interdit", "text/plain");
      const png = await QRCode.toBuffer(baseUrl(req) + "/", { width: 600, margin: 2 });
      return send(res, 200, png, "image/png");
    }

    send(res, 404, "Introuvable", "text/plain; charset=utf-8");
  } catch (e) {
    send(res, 500, { erreur: "serveur" });
  }
}).listen(PORT, () => console.log("Serveur prêt sur le port", PORT));
