"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const PORT = parseInt(process.env.PORT || "8080", 10);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const ADMIN_USER = (process.env.ADMIN_USER || "ariyan9x").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const ROOT = __dirname;

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, "site.db"));
db.exec(`
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(
  uid TEXT PRIMARY KEY, email TEXT UNIQUE, pass_hash TEXT, pwv INTEGER DEFAULT 1,
  name TEXT, phone TEXT UNIQUE, wa TEXT, dist TEXT, thana TEXT, birthday TEXT,
  balance REAL DEFAULT 0, verified TEXT DEFAULT 'No', wd_hash TEXT, photo TEXT DEFAULT '',
  banned INTEGER DEFAULT 0, referrer TEXT DEFAULT '', ref_paid INTEGER DEFAULT 0, joined TEXT);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, price REAL DEFAULT 0, url TEXT DEFAULT '', created TEXT);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT, pid TEXT, email TEXT, status TEXT DEFAULT 'Pending', trxid TEXT DEFAULT '', url TEXT DEFAULT '', date TEXT);
CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, type TEXT, amt REAL, ref TEXT DEFAULT '', date TEXT, status TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS withdrawals(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, uid TEXT, amount REAL, method TEXT, number TEXT, status TEXT DEFAULT 'Pending', date TEXT);
CREATE TABLE IF NOT EXISTS deposits(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, uid TEXT, trxid TEXT UNIQUE, amount REAL DEFAULT 0, status TEXT DEFAULT 'Pending', date TEXT);
CREATE TABLE IF NOT EXISTS logins(id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT, email TEXT, ip TEXT, device TEXT, date TEXT);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT DEFAULT '', title TEXT, body TEXT, date TEXT);
CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT);
`);

for (const q of ["ALTER TABLE products ADD COLUMN file TEXT DEFAULT ''", "ALTER TABLE products ADD COLUMN fname TEXT DEFAULT ''", "ALTER TABLE products ADD COLUMN descr TEXT DEFAULT ''", "ALTER TABLE orders ADD COLUMN product_id INTEGER DEFAULT 0", "ALTER TABLE products ADD COLUMN cat TEXT DEFAULT ''", "ALTER TABLE products ADD COLUMN cover TEXT DEFAULT ''", "ALTER TABLE products ADD COLUMN featured INTEGER DEFAULT 0"]) { try { db.exec(q); } catch {} }
const FILES_DIR = path.join(DATA_DIR, "files"); fs.mkdirSync(FILES_DIR, { recursive: true });
const COVERS_DIR = path.join(DATA_DIR, "covers"); fs.mkdirSync(COVERS_DIR, { recursive: true });
const AVATARS_DIR = path.join(DATA_DIR, "avatars"); fs.mkdirSync(AVATARS_DIR, { recursive: true });

const DEFAULTS = { bkashNum: "01327416157", nagadNum: "01327416157", regMode: "NO OTP", referStatus: "YES", referAmount: "10", tgUrl: "https://t.me/zoom_2_0_1", notice: "", statsUsers: "50000", statsDeliveries: "12000" };
const getSetting = (k) => { const r = db.prepare("SELECT v FROM settings WHERE k=?").get(k); return r ? r.v : DEFAULTS[k]; };
const setSetting = (k, v) => db.prepare("INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(k, String(v));
if (!db.prepare("SELECT v FROM settings WHERE k='_secret'").get()) setSetting("_secret", crypto.randomBytes(32).toString("hex"));
const SECRET = process.env.SESSION_SECRET || getSetting("_secret");

// ---------- helpers ----------
const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");
const hashPw = (pw) => { const s = crypto.randomBytes(16).toString("hex"); return s + ":" + crypto.scryptSync(String(pw), s, 32).toString("hex"); };
const checkPw = (pw, h) => {
  if (!h) return false; const [s, x] = h.split(":");
  const a = Buffer.from(crypto.scryptSync(String(pw), s, 32).toString("hex")), b = Buffer.from(x);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const sign = (obj) => { const p = Buffer.from(JSON.stringify(obj)).toString("base64url"); return p + "." + crypto.createHmac("sha256", SECRET).update(p).digest("base64url"); };
const unsign = (t) => {
  if (typeof t !== "string" || !t.includes(".")) return null;
  const [p, s] = t.split("."); const e = crypto.createHmac("sha256", SECRET).update(p).digest("base64url");
  if (s.length !== e.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(e))) return null;
  try { const o = JSON.parse(Buffer.from(p, "base64url").toString()); return o.e > Date.now() ? o : null; } catch { return null; }
};
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : NaN; };
const attempts = new Map();
function throttle(key, max = 8, windowMs = 10 * 60 * 1000) {
  const t = Date.now(); const a = (attempts.get(key) || []).filter((x) => t - x < windowMs);
  attempts.set(key, a); if (a.length >= max) return false; a.push(t); return true;
}
const clientIp = (req) => (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();

function userView(u) {
  return {
    uid: u.uid, email: u.email, name: u.name, phone: u.phone, wa: u.wa, dist: u.dist, thana: u.thana,
    birthday: u.birthday || "", balance: u.balance, isVerified: u.verified, hasWithdrawPass: !!u.wd_hash,
    photo: u.photo || "", joinedDate: (u.joined || "").slice(0, 10),
    bkashNum: getSetting("bkashNum"), nagadNum: getSetting("nagadNum"), regMode: getSetting("regMode"),
    referStatus: getSetting("referStatus"), referAmount: getSetting("referAmount"),
    tgUrl: getSetting("tgUrl"), notice: getSetting("notice"),
  };
}
function authUser(p) {
  const tok = unsign(p.login_pass);
  if (!tok || !tok.u) return null;
  const u = db.prepare("SELECT * FROM users WHERE uid=?").get(tok.u);
  return u && tok.v === u.pwv ? u : null;
}
function addHistory(email, type, amt, ref, status = "") {
  db.prepare("INSERT INTO history(email,type,amt,ref,date,status) VALUES(?,?,?,?,?,?)").run(email, type, amt, ref, now(), status);
}
function credit(u, amount, type, ref) {
  db.prepare("UPDATE users SET balance=balance+? WHERE uid=?").run(amount, u.uid);
  addHistory(u.email, type, amount, ref);
}
function payReferral(u) {
  if (!u.referrer || u.ref_paid || getSetting("referStatus").toUpperCase() === "NO") return;
  const r = db.prepare("SELECT * FROM users WHERE uid=?").get(u.referrer);
  const amt = num(getSetting("referAmount"));
  if (!r || r.uid === u.uid || !(amt > 0)) return;
  credit(r, amt, "Referral Bonus", u.uid);
  db.prepare("UPDATE users SET ref_paid=1 WHERE uid=?").run(u.uid);
}

// ---------- public API (used by the website) ----------
function api(p, ip) {
  const action = p.action;
  switch (action) {
    case "getSystemSettings":
      return { bkashNum: getSetting("bkashNum"), nagadNum: getSetting("nagadNum"), regMode: getSetting("regMode"), referStatus: getSetting("referStatus"), referAmount: getSetting("referAmount"), tgUrl: getSetting("tgUrl"), notice: getSetting("notice") };
    case "getProducts":
      return db.prepare("SELECT id,title,price,descr,created,cat,cover,fname,featured,(SELECT COUNT(*) FROM orders o WHERE o.product_id=products.id) sales FROM products WHERE file<>'' OR url<>'' ORDER BY featured DESC, id DESC").all();
    case "getPublicStats": {
      const c = (q) => db.prepare(q).get().c;
      return { users: c("SELECT COUNT(*) c FROM users") + (parseInt(getSetting("statsUsers"), 10) || 0), files: c("SELECT COUNT(*) c FROM products WHERE file<>'' OR url<>''"), sales: c("SELECT COUNT(*) c FROM orders") + (parseInt(getSetting("statsDeliveries"), 10) || 0) };
    }
    case "sendOTP": case "verifyOTP":
      return { result: "error", msg: "OTP সিস্টেম বন্ধ আছে।" };
    case "register": {
      if (!throttle("reg:" + ip, 10, 60 * 60 * 1000)) return { result: "error", msg: "অনেকবার চেষ্টা করেছেন, পরে আবার চেষ্টা করুন।" };
      const email = String(p.email || "").toLowerCase().trim(), phone = String(p.phone || "").trim(), wa = String(p.whatsapp || "").trim();
      const pw = String(p.password || "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^01[3-9]\d{8}$/.test(phone) || pw.length < 6 || !p.name) return { result: "error", msg: "তথ্য সঠিক নয়।" };
      if (db.prepare("SELECT 1 FROM users WHERE email=?").get(email)) return { result: "exists_email" };
      if (db.prepare("SELECT 1 FROM users WHERE phone=?").get(phone)) return { result: "exists_phone" };
      if (wa && db.prepare("SELECT 1 FROM users WHERE wa=?").get(wa)) return { result: "exists_whatsapp" };
      let uid; do { uid = "AR-" + (100000 + crypto.randomInt(900000)); } while (db.prepare("SELECT 1 FROM users WHERE uid=?").get(uid));
      const ref = db.prepare("SELECT uid FROM users WHERE uid=?").get(String(p.referrer || ""));
      db.prepare("INSERT INTO users(uid,email,pass_hash,name,phone,wa,dist,thana,birthday,referrer,joined) VALUES(?,?,?,?,?,?,?,?,?,?,?)")
        .run(uid, email, hashPw(pw), String(p.name).slice(0, 80), phone, wa, String(p.district || "").slice(0, 60), String(p.thana || "").slice(0, 60), "", ref ? ref.uid : "", now());
      return { result: "success", uid };
    }
    case "login": {
      const email = String(p.email || "").toLowerCase().trim();
      if (!throttle("login:" + ip, 20) || !throttle("loginE:" + email)) return { error: "অনেকবার ভুল চেষ্টা। কিছুক্ষণ পরে আবার চেষ্টা করুন।" };
      const u = db.prepare("SELECT * FROM users WHERE email=?").get(email);
      if (!u || !checkPw(p.password, u.pass_hash)) return { error: "invalid" };
      if (u.banned) return { result: "banned", msg: "আপনার অ্যাকাউন্ট নিষিদ্ধ করা হয়েছে।" };
      return Object.assign(userView(u), { token: sign({ u: u.uid, v: u.pwv, e: Date.now() + 30 * 864e5 }) });
    }
  }
  // ----- authenticated actions -----
  const u = authUser(p);
  if (!u) return { error: "auth", result: "error", msg: "আবার লগইন করুন।" };
  if (u.banned) return { result: "banned", msg: "আপনার অ্যাকাউন্ট নিষিদ্ধ।" };
  switch (action) {
    case "loginLog":
      db.prepare("INSERT INTO logins(uid,email,ip,device,date) VALUES(?,?,?,?,?)").run(u.uid, u.email, String(p.ip || "").slice(0, 64), String(p.device || "").slice(0, 120), now());
      return { result: "success" };
    case "getUser": return userView(u);
    case "getOrders":
      return db.prepare("SELECT o.pid,o.status,o.trxid,o.date,o.url,p.title,p.cat,p.cover FROM orders o LEFT JOIN products p ON p.id=o.product_id WHERE o.email=? ORDER BY o.id DESC").all(u.email);
    case "getDeposits":
      return db.prepare("SELECT trxid,amount,status,date FROM deposits WHERE email=? ORDER BY id DESC LIMIT 100").all(u.email);
    case "getHistory":
      return db.prepare("SELECT type,amt,ref,date,status FROM history WHERE email=? ORDER BY id DESC LIMIT 200").all(u.email);
    case "getWithdrawals":
      return db.prepare("SELECT amount,status,method,number,date FROM withdrawals WHERE email=? ORDER BY id DESC LIMIT 100").all(u.email);
    case "getReferralStats": {
      const count = db.prepare("SELECT COUNT(*) c FROM users WHERE referrer=?").get(u.uid).c;
      const inc = db.prepare("SELECT COALESCE(SUM(amt),0) s FROM history WHERE email=? AND type='Referral Bonus'").get(u.email).s;
      return { count, income: inc };
    }
    case "getMessages":
      return db.prepare("SELECT id,title,body,date FROM messages WHERE uid='' OR uid=? ORDER BY id DESC LIMIT 50").all(u.uid);
    case "buyProduct": {
      const pr = db.prepare("SELECT * FROM products WHERE id=?").get(parseInt(p.product_id, 10) || 0);
      if (!pr || (!pr.file && !pr.url)) return { result: "error", msg: "ফাইল পাওয়া যায়নি।" };
      const have = db.prepare("SELECT * FROM orders WHERE email=? AND product_id=?").get(u.email, pr.id);
      if (have) return { result: "success", url: have.url, pid: have.pid, again: true };
      if (pr.price > 0) {
        const r = db.prepare("UPDATE users SET balance=balance-? WHERE uid=? AND balance>=?").run(pr.price, u.uid, pr.price);
        if (!r.changes) return { result: "low_balance", msg: "ব্যালেন্স কম। আগে রিচার্জ করুন।" };
      }
      const pid = "P" + pr.id + "-" + crypto.randomInt(1000, 9999);
      const ins = db.prepare("INSERT INTO orders(pid,email,status,trxid,url,date,product_id) VALUES(?,?,?,?,?,?,?)").run(pid, u.email, "Complete", "WALLET", "", now(), pr.id);
      const url = pr.file ? "/download/" + sign({ o: Number(ins.lastInsertRowid), e: Date.now() + 10 * 365 * 864e5 }) : pr.url;
      db.prepare("UPDATE orders SET url=? WHERE id=?").run(url, ins.lastInsertRowid);
      if (pr.price > 0) addHistory(u.email, "Purchase", -pr.price, pr.title, "");
      payReferral(u);
      return { result: "success", url, pid, new_balance: db.prepare("SELECT balance FROM users WHERE uid=?").get(u.uid).balance };
    }
    case "addBalance": {
      const trx = String(p.trxid || "").trim().toUpperCase();
      if (trx.length < 4 || trx.length > 40 || !/^[A-Z0-9]+$/.test(trx)) return { result: "invalid" };
      if (!throttle("dep:" + u.uid, 10, 60 * 60 * 1000)) return { result: "error", msg: "অনেকবার চেষ্টা করেছেন।" };
      if (db.prepare("SELECT 1 FROM deposits WHERE trxid=?").get(trx)) return { result: "used" };
      db.prepare("INSERT INTO deposits(email,uid,trxid,date) VALUES(?,?,?,?)").run(u.email, u.uid, trx, now());
      return { result: "pending", new_balance: u.balance, msg: "রিকোয়েস্ট জমা হয়েছে। অ্যাডমিন যাচাই করলে ব্যালেন্স যোগ হবে।" };
    }
    case "withdraw": {
      const amount = num(p.amount); const method = p.method === "nagad" ? "nagad" : "bkash";
      const number = String(p.number || "").trim();
      if (!u.wd_hash || !u.birthday) return { result: "error", msg: "সেটিংস থেকে উইথড্র পাসওয়ার্ড ও জন্ম তারিখ সেট করুন।" };
      if (!throttle("wd:" + u.uid, 6, 10 * 60 * 1000)) return { result: "error", msg: "অনেকবার চেষ্টা করেছেন।" };
      if (!checkPw(p.auth_pass, u.wd_hash)) return { result: "error", msg: "উইথড্র পাসওয়ার্ড ভুল।" };
      if (!/^01[3-9]\d{8}$/.test(number)) return { result: "error", msg: "নম্বর সঠিক নয়।" };
      if (!(amount >= 100 && amount <= 10000)) return { result: "error", msg: "সর্বনিম্ন ৳100, সর্বোচ্চ ৳10,000।" };
      const r = db.prepare("UPDATE users SET balance=balance-? WHERE uid=? AND balance>=?").run(amount, u.uid, amount);
      if (!r.changes) return { result: "low_balance" };
      db.prepare("INSERT INTO withdrawals(email,uid,amount,method,number,date) VALUES(?,?,?,?,?,?)").run(u.email, u.uid, amount, method, number, now());
      addHistory(u.email, "Withdraw", -amount, method + " " + number, "Pending");
      return { result: "success" };
    }
    case "updateProfile": {
      if (p.photo && !p.name) {
        const url = String(p.photo); if (!/^https:\/\//.test(url) || url.length > 500) return { result: "error" };
        db.prepare("UPDATE users SET photo=? WHERE uid=?").run(url, u.uid); return { result: "success" };
      }
      const phone = String(p.phone || "").trim(), wa = String(p.whatsapp || "").trim();
      if (!p.name || !/^01[3-9]\d{8}$/.test(phone)) return { result: "error", msg: "তথ্য সঠিক নয়।" };
      if (db.prepare("SELECT 1 FROM users WHERE phone=? AND uid<>?").get(phone, u.uid)) return { result: "error", msg: "এই মোবাইল নম্বর ব্যবহৃত হয়েছে।" };
      let wd = u.wd_hash;
      if (p.withdraw_password) {
        if (String(p.withdraw_password).length < 4) return { result: "error", msg: "উইথড্র পাসওয়ার্ড কমপক্ষে ৪ অক্ষর।" };
        if (u.wd_hash && !checkPw(p.old_withdraw_pass, u.wd_hash)) return { result: "error", msg: "পুরাতন উইথড্র পাসওয়ার্ড ভুল।" };
        wd = hashPw(p.withdraw_password);
      }
      let ph = u.pass_hash, pwv = u.pwv;
      if (p.password) { if (String(p.password).length < 6) return { result: "error", msg: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষর।" }; ph = hashPw(p.password); pwv++; }
      db.prepare("UPDATE users SET name=?,phone=?,wa=?,dist=?,thana=?,birthday=?,wd_hash=?,pass_hash=?,pwv=? WHERE uid=?")
        .run(String(p.name).slice(0, 80), phone, wa, String(p.district || "").slice(0, 60), String(p.thana || "").slice(0, 60), String(p.birthday || u.birthday || ""), wd, ph, pwv, u.uid);
      const out = { result: "success" };
      if (pwv !== u.pwv) out.token = sign({ u: u.uid, v: pwv, e: Date.now() + 30 * 864e5 });
      return out;
    }
    case "updateProfile_photo": case "updatePhoto": {
      const url = String(p.photo || ""); if (!/^https:\/\//.test(url) || url.length > 500) return { result: "error" };
      db.prepare("UPDATE users SET photo=? WHERE uid=?").run(url, u.uid); return { result: "success" };
    }
  }
  return { result: "error", msg: "unknown action" };
}

// ---------- admin API ----------
function adminAuthed(req) {
  const t = unsign((req.headers.authorization || "").replace(/^Bearer /, ""));
  return !!(t && t.a === ADMIN_USER && ADMIN_PASSWORD);
}
function admin(route, p, ip) {
  if (route === "login") {
    if (!ADMIN_PASSWORD) return [503, { error: "ADMIN_PASSWORD সেট করা হয়নি।" }];
    if (!throttle("adm:" + ip, 6, 15 * 60 * 1000)) return [429, { error: "অনেকবার চেষ্টা। পরে আবার করুন।" }];
    const a = Buffer.from(String(p.password || "")), b = Buffer.from(ADMIN_PASSWORD);
    const uname = String(p.username || "").trim().toLowerCase(); const ok = (uname === ADMIN_USER || uname === (process.env.ADMIN_EMAIL || "ariyan@aruxmlhub.com").toLowerCase()) && a.length === b.length && crypto.timingSafeEqual(a, b);
    return ok ? [200, { token: sign({ a: ADMIN_USER, e: Date.now() + 12 * 3600e3 }), name: "Ariyan" }] : [401, { error: "ইউজারনেম বা পাসওয়ার্ড ভুল" }];
  }
  switch (route) {
    case "stats": {
      const c = (q) => db.prepare(q).get().c;
      return [200, {
        users: c("SELECT COUNT(*) c FROM users"), balance: db.prepare("SELECT COALESCE(SUM(balance),0) s FROM users WHERE balance < 999000").get().s,
        pendingDeposits: c("SELECT COUNT(*) c FROM deposits WHERE status='Pending'"), pendingWithdrawals: c("SELECT COUNT(*) c FROM withdrawals WHERE status='Pending'"),
        orders: c("SELECT COUNT(*) c FROM orders"), messages: c("SELECT COUNT(*) c FROM messages"), products: c("SELECT COUNT(*) c FROM products"),
      }];
    }
    case "users": {
      const q = "%" + String(p.q || "") + "%";
      return [200, db.prepare("SELECT uid,email,name,phone,wa,balance,verified,banned,joined FROM users WHERE email LIKE ? OR name LIKE ? OR phone LIKE ? OR uid LIKE ? ORDER BY joined DESC LIMIT 200").all(q, q, q, q)];
    }
    case "userAction": {
      const key = String(p.uid || "").trim();
      const u = db.prepare("SELECT * FROM users WHERE uid=? OR lower(email)=lower(?)").get(key, key);
      if (!u) return [404, { error: "ইউজার পাওয়া যায়নি (UID বা Email ঠিক দিন)" }];
      if (p.op === "ban") db.prepare("UPDATE users SET banned=? WHERE uid=?").run(p.value ? 1 : 0, u.uid);
      else if (p.op === "verify") db.prepare("UPDATE users SET verified=? WHERE uid=?").run(p.value ? "Yes" : "No", u.uid);
      else if (p.op === "balance") {
        const amt = num(p.amount); if (!Number.isFinite(amt) || amt === 0) return [400, { error: "amount" }];
        credit(u, amt, amt > 0 ? "Admin Credit" : "Admin Debit", String(p.note || "admin"));
      } else if (p.op === "password") {
        if (String(p.value || "").length < 6) return [400, { error: "কমপক্ষে ৬ অক্ষর" }];
        db.prepare("UPDATE users SET pass_hash=?, pwv=pwv+1 WHERE uid=?").run(hashPw(p.value), u.uid);
      } else if (p.op === "clearWithdrawPass") db.prepare("UPDATE users SET wd_hash=NULL WHERE uid=?").run(u.uid);
      else return [400, { error: "op" }];
      return [200, { ok: true }];
    }
    case "deposits": return [200, db.prepare("SELECT * FROM deposits ORDER BY (status='Pending') DESC, id DESC LIMIT 300").all()];
    case "depositAction": {
      const d = db.prepare("SELECT * FROM deposits WHERE id=?").get(p.id);
      if (!d || d.status !== "Pending") return [400, { error: "already processed" }];
      if (p.op === "approve") {
        const amt = num(p.amount); const u = db.prepare("SELECT * FROM users WHERE uid=?").get(d.uid);
        if (!(amt > 0) || !u) return [400, { error: "amount" }];
        db.prepare("UPDATE deposits SET status='Approved', amount=? WHERE id=?").run(amt, d.id);
        credit(u, amt, "Deposit", d.trxid); payReferral(u);
      } else db.prepare("UPDATE deposits SET status='Rejected' WHERE id=?").run(d.id);
      return [200, { ok: true }];
    }
    case "withdrawals": return [200, db.prepare("SELECT * FROM withdrawals ORDER BY (status='Pending') DESC, id DESC LIMIT 300").all()];
    case "withdrawalAction": {
      const w = db.prepare("SELECT * FROM withdrawals WHERE id=?").get(p.id);
      if (!w || w.status !== "Pending") return [400, { error: "already processed" }];
      if (p.op === "complete") {
        db.prepare("UPDATE withdrawals SET status='Complete' WHERE id=?").run(w.id);
        db.prepare("UPDATE history SET status='Complete' WHERE email=? AND type='Withdraw' AND status='Pending' AND amt=?").run(w.email, -w.amount);
      } else {
        const u = db.prepare("SELECT * FROM users WHERE uid=?").get(w.uid);
        db.prepare("UPDATE withdrawals SET status='Rejected' WHERE id=?").run(w.id);
        if (u) credit(u, w.amount, "Withdraw Refund", "#" + w.id);
      }
      return [200, { ok: true }];
    }
    case "products": return [200, db.prepare("SELECT id,title,price,url,fname,descr,created,cat,cover,featured,(SELECT COUNT(*) FROM orders o WHERE o.product_id=products.id) sales FROM products ORDER BY id DESC").all()];
    case "productSave": {
      if (!p.title) return [400, { error: "title" }];
      const cat = String(p.cat || "").slice(0, 40), cover = path.basename(String(p.cover || "")), feat = p.featured ? 1 : 0;
      if (p.id) db.prepare("UPDATE products SET title=?,price=?,url=?,descr=?,cat=?,cover=?,featured=? WHERE id=?").run(p.title, num(p.price) || 0, p.url || "", p.descr || "", cat, cover, feat, p.id);
      else db.prepare("INSERT INTO products(title,price,url,descr,cat,cover,featured,created) VALUES(?,?,?,?,?,?,?,?)").run(p.title, num(p.price) || 0, p.url || "", p.descr || "", cat, cover, feat, now());
      return [200, { ok: true }];
    }
    case "productDelete": {
      const pr = db.prepare("SELECT file FROM products WHERE id=?").get(p.id);
      if (pr && pr.file) fs.rm(path.join(FILES_DIR, path.basename(pr.file)), () => {});
      db.prepare("DELETE FROM products WHERE id=?").run(p.id); return [200, { ok: true }];
    }
    case "orders": return [200, db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 300").all()];
    case "orderSave": {
      const email = String(p.email || "").toLowerCase().trim();
      if (!db.prepare("SELECT 1 FROM users WHERE email=?").get(email)) return [400, { error: "এই ইমেইলের ইউজার নেই" }];
      if (p.id) db.prepare("UPDATE orders SET pid=?,email=?,status=?,trxid=?,url=? WHERE id=?").run(p.pid, email, p.status || "Pending", p.trxid || "", p.url || "", p.id);
      else db.prepare("INSERT INTO orders(pid,email,status,trxid,url,date) VALUES(?,?,?,?,?,?)").run(p.pid || "", email, p.status || "Pending", p.trxid || "", p.url || "", now());
      return [200, { ok: true }];
    }
    case "orderDelete": db.prepare("DELETE FROM orders WHERE id=?").run(p.id); return [200, { ok: true }];
    case "messages": return [200, db.prepare("SELECT * FROM messages ORDER BY id DESC LIMIT 100").all()];
    case "messageSend": {
      const title = String(p.title || "").trim().slice(0, 120), body = String(p.body || "").trim().slice(0, 2000), uid = String(p.uid || "").trim();
      if (!title || !body) return [400, { error: "শিরোনাম ও মেসেজ লিখুন" }];
      if (uid && !db.prepare("SELECT 1 FROM users WHERE uid=?").get(uid)) return [400, { error: "এই UID-এর ইউজার নেই" }];
      db.prepare("INSERT INTO messages(uid,title,body,date) VALUES(?,?,?,?)").run(uid, title, body, now());
      return [200, { ok: true }];
    }
    case "messageDelete": db.prepare("DELETE FROM messages WHERE id=?").run(p.id); return [200, { ok: true }];
    case "logins": return [200, db.prepare("SELECT * FROM logins ORDER BY id DESC LIMIT 200").all()];
    case "getSettings": return [200, Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, getSetting(k)]))];
    case "saveSettings":
      for (const k of Object.keys(DEFAULTS)) if (p[k] !== undefined) setSetting(k, String(p[k]).slice(0, k === "notice" ? 300 : 80));
      return [200, { ok: true }];
  }
  return [404, { error: "not found" }];
}

// ---------- http ----------
// Owner wallet account: log in on the site with ADMIN_EMAIL / ADMIN_PASSWORD, balance kept at 999999+
try {
  const aEmail = (process.env.ADMIN_EMAIL || "ariyan@aruxmlhub.com").toLowerCase();
  const aUser = db.prepare("SELECT uid,balance FROM users WHERE email=?").get(aEmail);
  if (!aUser && process.env.ADMIN_PASSWORD) {
    db.prepare("INSERT INTO users(uid,email,pass_hash,name,phone,wa,balance,verified,joined) VALUES(?,?,?,?,?,?,?,?,?)")
      .run("AR-ADMIN", aEmail, hashPw(process.env.ADMIN_PASSWORD), "Ariyan", "01327416157", "01327416157", 999999, "Yes", now());
  } else if (aUser && aUser.balance < 999999) db.prepare("UPDATE users SET balance=999999 WHERE uid=?").run(aUser.uid);
} catch (e) { console.error("admin wallet seed failed", e.message); }

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".json": "application/json", ".ico": "image/x-icon" };
const STATIC = new Set(["index.html", "admin.html"]);
function readBody(req) {
  return new Promise((res, rej) => {
    let b = ""; req.on("data", (c) => { b += c; if (b.length > 1e6) { rej(new Error("big")); req.destroy(); } });
    req.on("end", () => { try { res(b ? JSON.parse(b) : {}); } catch { res({}); } });
  });
}
const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"); const ip = clientIp(req);
  try {
    if (url.pathname === "/health") return send(res, 200, { ok: true });
    if (url.pathname === "/admin/upload" && req.method === "POST") {
      if (!adminAuthed(req)) return send(res, 401, { error: "unauthorized" });
      const title = (url.searchParams.get("title") || "").trim().slice(0, 150), price = num(url.searchParams.get("price")) || 0;
      const descr = (url.searchParams.get("descr") || "").slice(0, 1000);
      const cat = (url.searchParams.get("cat") || "").slice(0, 40), cover = path.basename(url.searchParams.get("cover") || ""), feat = url.searchParams.get("featured") === "1" ? 1 : 0;
      const replaceId = parseInt(url.searchParams.get("id") || "0", 10) || 0;
      const fname = path.basename(decodeURIComponent(req.headers["x-filename"] || "file.xml")).replace(/[^\w.\- ]/g, "_").slice(0, 100);
      if (!title && !replaceId) return send(res, 400, { error: "title দিন" });
      const stored = crypto.randomBytes(12).toString("hex") + "-" + fname;
      const out = fs.createWriteStream(path.join(FILES_DIR, stored)); let size = 0, bad = false;
      req.on("data", (c) => { size += c.length; if (size > 50e6 && !bad) { bad = true; out.destroy(); req.destroy(); } });
      req.pipe(out);
      out.on("finish", () => {
        if (bad || !size) { fs.rm(path.join(FILES_DIR, stored), () => {}); return send(res, 400, { error: "ফাইল খালি বা ৫০MB-এর বেশি" }); }
        if (replaceId) {
          const old = db.prepare("SELECT file FROM products WHERE id=?").get(replaceId);
          if (old && old.file) fs.rm(path.join(FILES_DIR, path.basename(old.file)), () => {});
          db.prepare("UPDATE products SET file=?,fname=? WHERE id=?").run(stored, fname, replaceId);
        } else db.prepare("INSERT INTO products(title,price,url,descr,file,fname,cat,cover,featured,created) VALUES(?,?,?,?,?,?,?,?,?,?)").run(title, price, "", descr, stored, fname, cat, cover, feat, now());
        send(res, 200, { ok: true });
      });
      out.on("error", () => send(res, 500, { error: "save failed" }));
      return;
    }
    const imgUpload = (dir, maxB, done) => {
      const ct = String(req.headers["content-type"] || ""); const ex = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif" }[ct];
      if (!ex) return send(res, 400, { error: "শুধু PNG/JPG/WEBP ছবি" });
      const name = crypto.randomBytes(10).toString("hex") + ex; const out = fs.createWriteStream(path.join(dir, name)); let size = 0, bad = false;
      req.on("data", (c) => { size += c.length; if (size > maxB && !bad) { bad = true; out.destroy(); req.destroy(); } });
      req.pipe(out);
      out.on("finish", () => { if (bad || !size) { fs.rm(path.join(dir, name), () => {}); return send(res, 400, { error: "ছবি খালি বা বেশি বড়" }); } done(name); });
      out.on("error", () => send(res, 500, { error: "save failed" }));
    };
    if (url.pathname === "/admin/cover" && req.method === "POST") {
      if (!adminAuthed(req)) return send(res, 401, { error: "unauthorized" });
      return imgUpload(COVERS_DIR, 4e6, (name) => send(res, 200, { name }));
    }
    if (url.pathname === "/avatar" && req.method === "POST") {
      const u = authUser({ login_pass: (req.headers.authorization || "").replace(/^Bearer /, "") });
      if (!u) return send(res, 401, { error: "auth" });
      return imgUpload(AVATARS_DIR, 1.5e6, (name) => { db.prepare("UPDATE users SET photo=? WHERE uid=?").run("/avatar/" + name, u.uid); send(res, 200, { url: "/avatar/" + name }); });
    }
    const mImg = /^\/(cover|avatar)\/([\w.-]+)$/.exec(url.pathname);
    if (mImg && req.method === "GET") {
      const fp = path.join(mImg[1] === "cover" ? COVERS_DIR : AVATARS_DIR, path.basename(mImg[2]));
      if (!fs.existsSync(fp)) { res.writeHead(404); return res.end("Not found"); }
      res.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "image/jpeg", "Cache-Control": "public, max-age=86400" });
      return fs.createReadStream(fp).pipe(res);
    }
    if (url.pathname.startsWith("/download/")) {
      const t = unsign(decodeURIComponent(url.pathname.slice(10)));
      const o = t && db.prepare("SELECT product_id FROM orders WHERE id=?").get(t.o);
      const pr = o && db.prepare("SELECT file,fname FROM products WHERE id=?").get(o.product_id);
      const fp = pr && pr.file && path.join(FILES_DIR, path.basename(pr.file));
      if (!fp || !fs.existsSync(fp)) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
      res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="' + pr.fname.replace(/"/g, "") + '"', "Cache-Control": "private, no-store" });
      return fs.createReadStream(fp).pipe(res);
    }
    if (url.pathname === "/api" && req.method === "POST") return send(res, 200, api(await readBody(req), ip));
    if (url.pathname.startsWith("/admin/api/") && req.method === "POST") {
      const route = url.pathname.slice("/admin/api/".length);
      if (route !== "login" && !adminAuthed(req)) return send(res, 401, { error: "unauthorized" });
      const [code, body] = admin(route, await readBody(req), ip); return send(res, code, body);
    }
    const rel = url.pathname === "/" ? "index.html" : url.pathname === "/admin" ? "admin.html" : decodeURIComponent(url.pathname.slice(1));
    const file = path.join(ROOT, rel);
    const ok = (STATIC.has(rel) || /^(css|js|img)\//.test(rel)) && file.startsWith(ROOT + path.sep);
    if (!ok && req.method === "GET" && !/^\/(api|admin|download|css|js|img|cover|avatar)\b/.test(url.pathname)) { res.writeHead(200, { "Content-Type": MIME[".html"], "Cache-Control": "no-cache" }); return fs.createReadStream(path.join(ROOT, "index.html")).pipe(res); }
    if (!ok || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": STATIC.has(rel) ? "no-cache" : "public, max-age=3600" });
    fs.createReadStream(file).pipe(res);
  } catch (e) { console.error(e); send(res, 500, { error: "server error" }); }
}).listen(PORT, "0.0.0.0", () => console.log("listening on " + PORT));
