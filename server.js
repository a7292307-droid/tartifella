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

// ---------- Comptes (connexion Discord) ----------
// Les comptes sont rangés dans Supabase (table tartifella_files, ligne "_site / accounts") : aucune table à créer.
const SECRET = env("SESSION_SECRET") || crypto.randomBytes(32).toString("hex");
const PASSWORD = env("SITE_PASSWORD");
const CLIENT_ID = env("DISCORD_CLIENT_ID");
const CLIENT_SECRET = env("DISCORD_CLIENT_SECRET");
const ADMIN_IDS = env("ADMIN_DISCORD_ID").split(/[\s,;]+/).filter(Boolean);
const SEED = ["Mr Anthony", "Patron Sefa", "Evan"];
const hmac = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("base64url");
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();
const fails = new Map();

let cache = null;
async function readStore(force = false) {
  if (!force && cache && Date.now() - cache.at < 15000) return cache.v;
  const [row] = await supabase("tartifella_files?guild_id=eq._site&user_id=eq.accounts&kind=eq.json&select=data");
  let v = null; try { v = row ? JSON.parse(row.data) : null; } catch {}
  if (!v) v = { accounts: SEED.map((name) => ({ key: crypto.randomUUID(), name, discordId: null, role: "patron", addedAt: Date.now() })), journal: [] };
  v.accounts ||= []; v.journal ||= [];
  cache = { at: Date.now(), v };
  return v;
}
async function writeStore(v) {
  v.journal = v.journal.slice(-400);
  await supabase("tartifella_files?on_conflict=guild_id,user_id,kind", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ guild_id: "_site", user_id: "accounts", kind: "json", data: JSON.stringify(v), updated_at: new Date().toISOString() }]),
  });
  cache = { at: Date.now(), v };
}
async function journal(who, what) {
  try { const v = await readStore(true); v.journal.push({ at: Date.now(), who: who?.name || "?", uid: who?.uid || null, what: String(what).slice(0, 200) }); await writeStore(v); } catch (e) { console.error("journal :", e.message); }
}
// Rôle actuel d'un utilisateur Discord (null = pas de compte)
async function roleOf(discordId) {
  if (ADMIN_IDS.includes(discordId)) return "admin";
  const a = (await readStore()).accounts.find((x) => x.discordId === discordId);
  return a ? a.role : null;
}
// ---------- Droits par page ----------
const PAGES = ["support", "identite", "salons", "accueil", "tickets", "carte", "employes", "paie", "quotas", "recrutement", "factures", "blanchiment", "infos", "giveaways", "annonces", "ouverture", "rolemenu", "planning", "commandes", "compta", "partenaires", "evenements", "pubs"];
async function pagesOf(discordId) {
  if (!discordId || ADMIN_IDS.includes(discordId)) return null; // null = tout
  const a = (await readStore()).accounts.find((x) => x.discordId === discordId);
  if (!a || a.role === "admin" || !Array.isArray(a.pages)) return null;
  return a.pages.filter((p) => PAGES.includes(p));
}
const ACTION_PAGES = [
  [/^ticket-(reply|messages|close)$/, ["support", "tickets"]], [/^ticket-/, ["tickets"]],
  [/^(dossier-|warn-|recover$|emp-)/, ["employes"]], [/^pay-preview$/, ["paie", "employes"]], [/^(pay-|payslip-)/, ["paie"]],
  [/^quota-/, ["quotas"]], [/^recruit-/, ["recrutement"]], [/^invoice-/, ["factures"]], [/^laundry-/, ["blanchiment"]],
  [/^info-/, ["infos"]], [/^giveaway-/, ["giveaways"]], [/^plan-/, ["planning"]], [/^abs-/, ["planning", "employes"]], [/^note-/, ["employes"]], [/^banners-refresh$/, ["identite"]], [/^rp-(contract|badge|resign)/, ["employes"]], [/^rp-prime/, ["paie", "employes"]], [/^rp-(compta|entry|bilan|tax)/, ["compta"]], [/^rp-(partner|b2b)/, ["partenaires"]], [/^rp-event/, ["evenements"]], [/^rp-(ads|ad-|daily)/, ["pubs"]], [/^eotw-/, ["paie"]], [/^(shop-|loyalty-)/, ["commandes"]], [/^annonce$/, ["annonces"]], [/^banner-preview$/, ["identite", "annonces", "infos"]], [/^ouverture$/, ["ouverture"]],
  [/^rolemenu$/, ["rolemenu"]], [/^menu-/, ["carte"]], [/^welcome-/, ["accueil"]], [/^refresh$/, null]
];
const KEY_PAGES = { brand: "identite", welcome: "accueil", goodbye: "accueil", laundry: "blanchiment", menu: "carte", pay: "paie", quota: "quotas", tickets: "tickets", recruitment: "recrutement" };
function canDo(pages, needed) {
  if (!pages || !needed) return true;
  return needed.some((p) => pages.includes(p));
}
const makeToken = (u) => { const p = Buffer.from(JSON.stringify({ ...u, exp: Date.now() + 12 * 3600e3 })).toString("base64url"); return `${p}.${hmac(p)}`; };
function readToken(t) {
  const [p, sig] = String(t || "").split(".");
  if (!p || !sig) return null;
  const good = Buffer.from(hmac(p)), got = Buffer.from(sig);
  if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) return null;
  try { const u = JSON.parse(Buffer.from(p, "base64url").toString()); return u.exp > Date.now() ? u : null; } catch { return null; }
}
const baseUrl = (req) => (env("PUBLIC_URL") || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");
const cookie = (req, name) => (String(req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`)) || [])[1];

// ---------- Application ----------
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(express.json({ limit: "8mb" }));
app.use((_req, res, next) => { res.set({ "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" }); next(); });
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch((e) => {
  if (!e.status) console.error(e);
  res.status(e.status || 500).json({ error: e.status ? e.message : "Erreur du serveur : " + e.message });
});

// Ce que la page de connexion doit afficher
app.get("/auth/config", (_req, res) => res.json({ discord: !!(CLIENT_ID && CLIENT_SECRET), password: !!PASSWORD }));

// 1) Bouton « Se connecter avec Discord »
app.get("/auth/discord", (req, res) => {
  if (!CLIENT_ID || !CLIENT_SECRET) return res.redirect("/#loginerr=" + encodeURIComponent("Connexion Discord pas encore réglée (DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET)."));
  const state = crypto.randomBytes(16).toString("hex");
  res.set("Set-Cookie", `tf_state=${state}; Path=/auth; HttpOnly; SameSite=Lax; Max-Age=600${req.secure ? "; Secure" : ""}`);
  const q = new URLSearchParams({ client_id: CLIENT_ID, response_type: "code", scope: "identify", redirect_uri: baseUrl(req) + "/auth/discord/callback", state, prompt: "none" });
  res.redirect("https://discord.com/oauth2/authorize?" + q);
});

// 2) Retour de Discord
app.get("/auth/discord/callback", async (req, res) => {
  const bad = (m) => res.redirect("/#loginerr=" + encodeURIComponent(m));
  try {
    if (req.query.error) return bad("Connexion Discord annulée.");
    const st = cookie(req, "tf_state");
    if (!st || st !== req.query.state) return bad("La connexion a expiré, réessaie.");
    res.set("Set-Cookie", "tf_state=; Path=/auth; Max-Age=0");
    const tr = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, grant_type: "authorization_code", code: String(req.query.code || ""), redirect_uri: baseUrl(req) + "/auth/discord/callback" }),
    });
    const tok = await tr.json().catch(() => ({}));
    if (!tok.access_token) { console.error("Discord OAuth :", tok); return bad("Discord a refusé la connexion (vérifie le Client Secret et l'adresse de redirection)."); }
    const me = await (await fetch("https://discord.com/api/users/@me", { headers: { Authorization: `Bearer ${tok.access_token}` } })).json();
    if (!me?.id) return bad("Impossible de lire ton compte Discord.");
    const role = await roleOf(me.id);
    const display = me.global_name || me.username;
    if (!role) { await journal({ name: display, uid: me.id }, "Connexion refusée (pas de compte)"); return bad(`Accès refusé : ${display} n'a pas de compte sur le site. Demande à l'admin de t'ajouter.`); }
    const v = await readStore(true);
    let acc = v.accounts.find((a) => a.discordId === me.id);
    if (!acc && role === "admin") { acc = { key: crypto.randomUUID(), name: display, discordId: me.id, role: "admin", addedAt: Date.now() }; v.accounts.push(acc); }
    const avatar = me.avatar ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png?size=64` : null;
    Object.assign(acc, { lastLogin: Date.now(), avatar, username: me.username });
    v.journal.push({ at: Date.now(), who: acc.name, uid: me.id, what: "Connexion" });
    await writeStore(v);
    res.redirect("/#login=" + makeToken({ uid: me.id, name: acc.name, role, avatar }));
  } catch (e) { console.error(e); bad("Erreur pendant la connexion : " + e.message); }
});

// Secours : code d'accès (donne les droits admin)
app.post("/api/login", wrap(async (req, res) => {
  if (!PASSWORD) throw fail("Connexion par code désactivée : utilise Discord.", 403);
  const ip = req.ip || "?";
  const f = fails.get(ip);
  if (f && f.until > Date.now()) throw fail("Trop d'essais. Réessaie dans quelques minutes.", 429);
  if (!crypto.timingSafeEqual(hash(req.body?.password ?? ""), hash(PASSWORD))) {
    const n = (f?.n || 0) + 1;
    fails.set(ip, { n, until: n >= 8 ? Date.now() + 10 * 60e3 : 0 });
    throw fail("Code incorrect.", 403);
  }
  fails.delete(ip);
  const u = { uid: null, name: "Admin (code d'accès)", role: "admin", avatar: null };
  await journal(u, "Connexion avec le code d'accès");
  res.json({ token: makeToken(u) });
}));

app.use("/api", wrap(async (req, res, next) => {
  const u = readToken(String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""));
  if (!u) throw fail("Session expirée, reconnecte-toi.", 401);
  if (u.uid) { // compte supprimé ou rôle changé : effet immédiat
    const role = await roleOf(u.uid);
    if (!role) throw fail("Ton compte a été retiré du site.", 401);
    u.role = role;
  }
  u.pages = u.role === "admin" ? null : await pagesOf(u.uid);
  req.user = u;
  next();
}));
app.post("/api/logout", (_req, res) => res.json({ ok: true }));
app.get("/api/me", (req, res) => res.json({ name: req.user.name, role: req.user.role, avatar: req.user.avatar, uid: req.user.uid, pages: req.user.pages || null }));

// ---------- Gestion des comptes (admin) ----------
const adminOnly = (req) => { if (req.user.role !== "admin") throw fail("Réservé à l'admin.", 403); };
app.get("/api/accounts", wrap(async (req, res) => {
  adminOnly(req);
  const v = await readStore(true);
  res.json({ accounts: v.accounts, journal: v.journal.slice(-200).reverse(), envAdmins: ADMIN_IDS, discordReady: !!(CLIENT_ID && CLIENT_SECRET) });
}));
app.post("/api/accounts", wrap(async (req, res) => {
  adminOnly(req);
  const { op, key, name, discordId, role } = req.body || {};
  const v = await readStore(true);
  const okId = (x) => /^\d{15,22}$/.test(String(x || ""));
  const okRole = (r) => ["admin", "patron"].includes(r);
  const clean = (n) => String(n || "").trim().slice(0, 40);
  let msg;
  if (op === "add") {
    if (!clean(name)) throw fail("Donne un nom.");
    if (discordId && !okId(discordId)) throw fail("Identifiant Discord invalide.");
    if (discordId && v.accounts.some((a) => a.discordId === discordId)) throw fail("Ce membre a déjà un compte.");
    v.accounts.push({ key: crypto.randomUUID(), name: clean(name), discordId: discordId || null, role: okRole(role) ? role : "patron", addedAt: Date.now(), addedBy: req.user.name });
    msg = `Compte ajouté : ${clean(name)}`;
  } else {
    const a = v.accounts.find((x) => x.key === key);
    if (!a) throw fail("Compte introuvable.");
    if (op === "remove") {
      if (a.discordId && a.discordId === req.user.uid) throw fail("Tu ne peux pas supprimer ton propre compte.");
      v.accounts = v.accounts.filter((x) => x !== a); msg = `Compte supprimé : ${a.name}`;
    } else if (op === "edit") {
      if (name !== undefined) { if (!clean(name)) throw fail("Donne un nom."); a.name = clean(name); }
      if (discordId !== undefined) {
        if (discordId && !okId(discordId)) throw fail("Identifiant Discord invalide.");
        if (discordId && v.accounts.some((x) => x !== a && x.discordId === discordId)) throw fail("Ce membre a déjà un compte.");
        a.discordId = discordId || null;
      }
      if (req.body.pages !== undefined) a.pages = Array.isArray(req.body.pages) ? req.body.pages.filter((p) => PAGES.includes(p)) : null;
      if (role !== undefined) {
        if (!okRole(role)) throw fail("Rôle inconnu.");
        if (a.discordId && a.discordId === req.user.uid && role !== "admin") throw fail("Tu ne peux pas retirer tes propres droits d'admin.");
        a.role = role;
      }
      msg = `Compte modifié : ${a.name}`;
    } else throw fail("Opération inconnue.");
  }
  v.journal.push({ at: Date.now(), who: req.user.name, uid: req.user.uid, what: msg });
  await writeStore(v);
  res.json({ ok: true, message: msg });
}));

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
  for (const k of Object.keys(req.body || {})) if (!canDo(req.user.pages, [KEY_PAGES[k] || "salons"])) throw fail("Tu n'as pas accès à cette page.", 403);
  const r = await askBot(req.params.id, "update", req.body || {});
  journal(req.user, "Réglages modifiés : " + Object.keys(req.body || {}).join(", "));
  res.json({ ok: true, warnings: r.warnings || [] });
}));

const LABEL = { "rp-contract-send": "Contrat envoyé", "rp-badge": "Badge publié", "rp-badge-all": "Badges publiés", "rp-resign-decide": "Démission traitée", "rp-prime-add": "Prime donnée", "rp-prime-del": "Prime supprimée", "rp-entry-add": "Opération de compta", "rp-entry-del": "Opération de compta supprimée", "rp-tax-paid": "Taxe payée", "rp-compta-settings": "Réglages compta", "rp-partner-save": "Partenaire enregistré", "rp-partner-del": "Partenaire supprimé", "rp-b2b-create": "Facture partenaire créée", "rp-b2b-paid": "Facture partenaire payée", "rp-event-create": "Événement publié", "rp-event-cancel": "Événement annulé", "rp-event-del": "Événement supprimé", "rp-ads-save": "Pubs modifiées", "rp-ad-now": "Pub publiée", "rp-daily-save": "Menu du jour modifié", "rp-daily-now": "Menu du jour publié", "ticket-reply": "Réponse à un ticket", "ticket-close": "Ticket fermé", "dossier-create": "Dossier employé créé", "dossier-edit": "Données RP modifiées", "dossier-grade": "Grade changé", "dossier-id": "Carte d'identité validée/refusée", "dossier-depart": "Départ d'un employé", "pay-send": "Fiches de paie envoyées", "pay-paid": "Paie marquée payée", "laundry-collect": "Blanchiment récupéré", "quota-reset": "Quotas remis à zéro", recover: "Récupération depuis Discord" };
app.post("/api/guild/:id/action", wrap(async (req, res) => {
  if (!/^\d{15,22}$/.test(req.params.id)) throw fail("Serveur invalide.");
  const { type, ...payload } = req.body || {};
  if (!/^[a-z0-9-]{3,40}$/.test(String(type)) || type === "update") throw fail("Action inconnue.");
  const need = ACTION_PAGES.find(([re]) => re.test(type));
  if (!canDo(req.user.pages, need ? need[1] : PAGES)) throw fail("Tu n'as pas accès à cette page.", 403);
  const r = await askBot(req.params.id, type, { ...payload, by: req.user.name });
  if (!/^(refresh|ticket-messages|pay-preview|payslip-preview|rp-compta-preview|rp-.*-image|po-image)$/.test(type)) journal(req.user, LABEL[type] || "Action : " + type);
  res.json({ ok: true, ...r });
}));

app.use("/api", (_req, res) => res.status(404).json({ error: "Introuvable." }));
// La page du site : public/index.html, ou index.html à côté de server.js
const PAGE = [path.join(DIR, "public", "index.html"), path.join(DIR, "index.html")].find((f) => fs.existsSync(f));
if (!PAGE) console.error("❌ index.html introuvable : envoie le fichier index.html sur GitHub (à côté de server.js ou dans un dossier public).");
app.get("*", (_req, res) => (PAGE ? res.sendFile(PAGE) : res.status(500).type("text").send("index.html manquant dans le dépôt GitHub.")));

const PORT = Number(env("PORT")) || 5173;
app.listen(PORT, () => console.log(`🧀 Site de gestion Tartifella : http://localhost:${PORT}`));
