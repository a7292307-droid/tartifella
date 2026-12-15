// Site de gestion Tartifella — hébergé sur Render, données dans Supabase (comme le site LSR).
// Le site ne parle pas à Discord : il lit ce que le bot a mis dans Supabase,
// et dépose ses demandes (enregistrer, publier…) dans la table tartifella_actions que le bot exécute.
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import express from "express";

dotenv.config();
const env = (key) => String(process.env[key] || "").trim();
const DIR = path.dirname(fileURLToPath(import.meta.url));

// ---------- Supabase ----------
async function supabase(p, options = {}) {
  const raw = env("SUPABASE_URL");
  const ref = raw.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/)?.[1];
  const base = ref ? `https://${ref}.supabase.co` : /^https?:\/\//.test(raw) ? new URL(raw).origin : `https://${raw.split("/")[0]}`;
  const res = await fetch(`${base}/rest/v1/${p}`, {
    ...options,
    headers: { apikey: env("SUPABASE_SECRET_KEY"), "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status} : ${(await res.text()).slice(0, 300)}`);
  const txt = await res.text();
  return txt ? JSON.parse(txt) : null;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (msg, status = 400) => Object.assign(new Error(msg), { status });

// Dépose une demande pour le bot et attend sa réponse
async function askBot(guildId, type, payload) {
  const [row] = await supabase("tartifella_actions", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ guild_id: guildId, type, payload }),
  });
  const until = Date.now() + (["pay-close", "pay-send", "quota-reset"].includes(type) ? 150000 : 30000);
  while (Date.now() < until) {
    await sleep(700);
    const [a] = await supabase(`tartifella_actions?id=eq.${row.id}&select=status,result`);
    if (a?.status === "done") return a.result || {};
    if (a?.status === "error") throw fail(a.result?.error || "Le bot a refusé la demande.");
  }
  const cancelled = await supabase(`tartifella_actions?id=eq.${row.id}&status=eq.pending`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ status: "cancelled" }),
  });
  if (cancelled?.length) throw fail("Le bot ne répond pas : il est sans doute éteint. Rien n'a été fait.", 504);
  throw fail("Le bot est encore en train de le faire. Actualise dans un instant.", 504);
}

// ---------- Connexion (mot de passe unique, session signée) ----------
const SECRET = env("SESSION_SECRET") || crypto.randomBytes(32).toString("hex");
const PASSWORD = env("SITE_PASSWORD");
const hmac = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("hex");
const makeToken = () => { const exp = String(Date.now() + 12 * 3600e3); return `${exp}.${hmac(exp)}`; };
function validToken(t) {
  const [exp, sig] = String(t || "").split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = Buffer.from(hmac(exp)), got = Buffer.from(sig);
  return good.length === got.length && crypto.timingSafeEqual(good, got);
}
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();
const fails = new Map();

// ---------- Application ----------
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(express.json({ limit: "2mb" }));
app.use((_req, res, next) => { res.set({ "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" }); next(); });
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  if (!e.status) console.error(e);
  res.status(e.status || 500).json({ error: e.status ? e.message : "Erreur du serveur : " + e.message });
});

app.post("/api/login", wrap(async (req, res) => {
  if (!PASSWORD) throw fail("SITE_PASSWORD n'est pas réglé sur l'hébergeur (Environment).", 500);
  const ip = req.ip || "?";
  const f = fails.get(ip);
  if (f && f.until > Date.now()) throw fail("Trop d'essais. Réessaie dans quelques minutes.", 429);
  if (!crypto.timingSafeEqual(hash(req.body?.password ?? ""), hash(PASSWORD))) {
    const n = (f?.n || 0) + 1;
    fails.set(ip, { n, until: n >= 8 ? Date.now() + 10 * 60e3 : 0 });
    throw fail("Mot de passe incorrect.", 403);
  }
  fails.delete(ip);
  res.json({ token: makeToken() });
}));

app.use("/api", (req, res, next) => {
  if (validToken(String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""))) return next();
  res.status(401).json({ error: "Session expirée, reconnecte-toi." });
});
app.post("/api/logout", (_req, res) => res.json({ ok: true }));

app.get("/api/guilds", wrap(async (_req, res) => {
  const rows = await supabase("tartifella_discord?select=guild_id,guild:data->guild&order=guild_id");
  res.json({ guilds: rows.map((r) => ({ id: r.guild_id, name: r.guild?.name ?? r.guild_id, icon: r.guild?.icon ?? null })) });
}));

app.get("/api/guild/:id", wrap(async (req, res) => {
  const id = req.params.id;
  if (!/^\d{15,22}$/.test(id)) throw fail("Serveur invalide.");
  const [[d], [c]] = await Promise.all([
    supabase(`tartifella_discord?guild_id=eq.${id}&select=data,updated_at`),
    supabase(`tartifella_config?guild_id=eq.${id}&select=value`),
  ]);
  if (!d || !c) throw fail("Le bot n'a pas encore envoyé les infos de ce serveur. Vérifie qu'il est allumé avec SUPABASE_URL et SUPABASE_SECRET_KEY.", 404);
  res.json({ ...d.data, config: c.value, seenAt: d.updated_at, botOnline: Date.now() - new Date(d.updated_at).getTime() < 3 * 60e3 });
}));

app.put("/api/guild/:id", wrap(async (req, res) => {
  if (!/^\d{15,22}$/.test(req.params.id)) throw fail("Serveur invalide.");
  const r = await askBot(req.params.id, "update", req.body || {});
  res.json({ ok: true, warnings: r.warnings || [] });
}));

app.post("/api/guild/:id/action", wrap(async (req, res) => {
  if (!/^\d{15,22}$/.test(req.params.id)) throw fail("Serveur invalide.");
  const { type, ...payload } = req.body || {};
  if (!/^[a-z-]{3,30}$/.test(String(type)) || type === "update") throw fail("Action inconnue.");
  res.json({ ok: true, ...(await askBot(req.params.id, type, payload)) });
}));

app.use("/api", (_req, res) => res.status(404).json({ error: "Introuvable." }));
// La page du site : public/index.html, ou index.html à côté de server.js
const PAGE = [path.join(DIR, "public", "index.html"), path.join(DIR, "index.html")].find((f) => fs.existsSync(f));
if (!PAGE) console.error("❌ index.html introuvable : envoie le fichier index.html sur GitHub (à côté de server.js ou dans un dossier public).");
app.get("*", (_req, res) => (PAGE ? res.sendFile(PAGE) : res.status(500).type("text").send("index.html manquant dans le dépôt GitHub.")));

const PORT = Number(env("PORT")) || 5173;
app.listen(PORT, () => console.log(`🧀 Site de gestion Tartifella : http://localhost:${PORT}`));
