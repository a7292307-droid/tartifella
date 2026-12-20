// ==========================================================
//  Bot Discord TARTIFELLA — fichier unique, tout est dedans.
//  A mettre avec package.json (et .env) dans le même dossier.
//  Fichier de démarrage : index.js
//  Site de gestion : SUPABASE_URL + SUPABASE_SECRET_KEY dans .env (comme le site LSR)
// ==========================================================
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/utils/db.js
var require_db = __commonJS({
  "src/utils/db.js"(exports2, module2) {
    var fs = require("fs");
    var path = require("path");
    var DIR = path.join(path.dirname(require.main?.filename || process.argv[1] || __filename), "data");
    var FILE = path.join(DIR, "guilds.json");
    var defaults = () => ({
      brand: {
        name: "Tartifella",
        slogan: "Le go\xFBt de la montagne en plein Los Santos",
        logo: null,
        // lien d'image (sinon icône du serveur)
        banner: null,
        // image de fond utilisée par toutes les bannières générées
        emoji: "\u{1F9C0}",
        theme: "montagne"
        // 'montagne' (chalet, tartiflette) ou 'simple' (dégradé bleu)
      },
      company: {
        clientRole: null,
        employeeRole: null,
        recruiterRole: null,
        applicationsChannel: null,
        serviceChannel: null,
        statusChannel: null,
        recruitmentOpen: true,
        serviceLog: true
        // copie des prises / fins de service dans le journal (salon staff)
      },
      // Dossiers employés : un salon privé par candidat / employé
      dossiers: {
        category: null,
        // catégorie Discord « 📁 DOSSIERS EMPLOYÉS »
        list: {}
        // userId -> { channelId, ficheId, idPhoto: { channelId, messageId }, status, nom, infos, dispo, createdAt, acceptedAt }
      },
      // Rémunération hebdomadaire
      pay: {
        commission: 20,
        // % du chiffre réalisé, pour les ventes sans montant « par pièce »
        bonus: 0,
        // prime si l'objectif est atteint ($)
        hourly: 0,
        // $ par heure de service
        counter: 0,
        // numéro des fiches de paie
        history: {}
        // userId -> [{ number, week, total, paid, channelId, messageId }]
      },
      // Blanchiment
      laundry: {
        fee: 8,
        // % perdu
        hours: 18,
        // délai avant récupération
        channel: null,
        role: null,
        // rôle autorisé à déposer (en plus des admins / staff)
        counter: 0,
        deposits: []
        // { id, userId, by, amount, fee, net, at, readyAt, status: 'pending'|'ready'|'collected', channelId, messageId, notified }
      },
      service: { active: {}, totals: {} },
      // userId -> début (ms) / total (ms)
      quota: {
        name: "Chiffre de la semaine",
        // titre affiché
        unit: "$",
        // devise
        goal: 5e3,
        // objectif par défaut pour chaque employé (en $)
        goals: {},
        // objectifs personnalisés : userId -> montant
        done: {},
        // userId -> montant total
        sales: {},
        // userId -> { idDuMenu: quantité vendue }
        salesAmount: {},
        // userId -> { idDuMenu: montant encaissé }
        free: {},
        // userId -> montant des ventes libres
        weekStart: null,
        // début de la semaine en cours (ms)
        history: {},
        // userId -> [{ amount, by, note, at, item, qty }]
        managerRoles: []
        // rôles qui peuvent remplir les quotas (en plus des admins / staff)
      },
      menu: { items: [] },
      // { name, price, category, description }
      welcome: {
        enabled: false,
        channel: null,
        title: "Bienvenue chez {brand}, {username} !",
        message: "Salut {user} \u{1F44B}\n\nBienvenue sur le Discord officiel de **{brand}** \u{1F9C0}\n\n> \u{1F4DC} Lis le r\xE8glement\n> \u{1F37D}\uFE0F D\xE9couvre notre carte\n> \u{1F3AB} Une commande ou une question ? Ouvre un ticket\n> \u{1F4BC} Envie de nous rejoindre ? Le recrutement est ouvert !\n\nTu es notre **{membercount}\u1D49** membre.",
        card: true,
        cardTitle: "BIENVENUE",
        cardSubtitle: "Tu es le membre n\xB0{membercount}",
        background: null,
        mention: true,
        dm: false,
        dmMessage: "Bienvenue sur **{server}**, {username} ! On est content de t'avoir parmi nous \u{1F499}"
      },
      goodbye: {
        enabled: false,
        channel: null,
        title: "Au revoir {username}",
        message: "**{tag}** a quitt\xE9 **{server}**. Nous sommes maintenant **{membercount}** membres."
      },
      autoroles: [],
      logs: { channel: null },
      tickets: {
        categories: [],
        // { id, name, emoji, description, roleId, parentId }
        staffRoles: [],
        transcripts: null,
        counter: 0,
        open: {}
        // channelId -> { userId, categoryId, category, number, claimedBy, openedAt }
      }
    });
    function deepMerge(target, source) {
      for (const key of Object.keys(source)) {
        const s = source[key];
        if (s && typeof s === "object" && !Array.isArray(s)) {
          if (!target[key] || typeof target[key] !== "object") target[key] = {};
          deepMerge(target[key], s);
        } else if (!(key in target)) {
          target[key] = s;
        }
      }
      return target;
    }
    var data = {};
    try {
      if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });
      if (fs.existsSync(FILE)) data = JSON.parse(fs.readFileSync(FILE, "utf8") || "{}");
    } catch (e) {
      console.error("[db] Lecture impossible, on repart de z\xE9ro :", e.message);
      data = {};
    }
    function get(guildId) {
      if (!data[guildId]) data[guildId] = defaults();
      else deepMerge(data[guildId], defaults());
      return data[guildId];
    }
    var timer = null;
    function save() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          const tmp = FILE + ".tmp";
          fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
          fs.renameSync(tmp, FILE);
        } catch (e) {
          console.error("[db] Sauvegarde impossible :", e.message);
        }
        for (const h of hooks) Promise.resolve().then(h).catch((e) => console.error("[db] Synchronisation :", e.message));
      }, 300);
    }
    var hooks = [];
    module2.exports = { get, save, all: () => data, onSave: (fn) => hooks.push(fn) };
  }
});

// src/utils/embed.js
var require_embed = __commonJS({
  "src/utils/embed.js"(exports2, module2) {
    var { EmbedBuilder, MessageFlags } = require("discord.js");
    var db = require_db();
    var BLUE = 3900150;
    var isUrl = (s) => typeof s === "string" && /^https?:\/\/\S+$/i.test(s.trim());
    function brand(guild) {
      const b = guild ? db.get(guild.id).brand : { name: "Tartifella", emoji: "\u{1F9C0}" };
      return {
        ...b,
        logoUrl: isUrl(b.logo) && b.logo || guild?.iconURL({ size: 256, extension: "png" }) || null
      };
    }
    function base(guild) {
      const e = new EmbedBuilder().setColor(BLUE).setTimestamp();
      if (guild) {
        const b = brand(guild);
        e.setFooter({ text: `${b.name}${b.slogan ? " \u2022 " + b.slogan : ""}`.slice(0, 2048), iconURL: b.logoUrl ?? void 0 });
      }
      return e;
    }
    function branded(guild, label) {
      const b = brand(guild);
      return base(guild).setAuthor({ name: label ? `${b.name} \u2022 ${label}` : b.name, iconURL: b.logoUrl ?? void 0 });
    }
    var ok = (text, guild) => base(guild).setDescription(`\u2705 ${text}`);
    var err = (text) => base().setDescription(`\u274C ${text}`);
    function reply(interaction, embed, extra = {}) {
      const payload = { embeds: [embed], flags: MessageFlags.Ephemeral, ...extra };
      if (interaction.deferred || interaction.replied) return interaction.editReply(payload);
      return interaction.reply(payload);
    }
    function fill(text, member) {
      if (!text) return text;
      const g = member.guild;
      return String(text).replaceAll("{user}", `<@${member.id}>`).replaceAll("{username}", member.displayName ?? member.user.username).replaceAll("{tag}", member.user.username).replaceAll("{id}", member.id).replaceAll("{server}", g.name).replaceAll("{brand}", db.get(g.id).brand.name).replaceAll("{membercount}", String(g.memberCount)).replaceAll("\\n", "\n");
    }
    module2.exports = { BLUE, base, branded, brand, ok, err, reply, fill, isUrl };
  }
});

// src/utils/scene.js
var require_scene = __commonJS({
  "src/utils/scene.js"(exports2, module2) {
    var canvasLib = null;
    try {
      canvasLib = require("@napi-rs/canvas");
    } catch {
    }
    var cache = /* @__PURE__ */ new Map();
    function rng(seed) {
      let s = seed >>> 0;
      return () => {
        s = s * 1664525 + 1013904223 >>> 0;
        return s / 4294967296;
      };
    }
    function sky(ctx, W, H, layout) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#040a22");
      g.addColorStop(0.45, "#0e2766");
      g.addColorStop(0.8, "#1f4fb0");
      g.addColorStop(1, "#3a6fd1");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const r = rng(7);
      for (let k = 0; k < 160; k++) {
        const x = r() * W;
        const y = r() * H * 0.55;
        const s = r() * 1.6 + 0.3;
        ctx.fillStyle = `rgba(220,235,255,${0.3 + r() * 0.6})`;
        ctx.beginPath();
        ctx.arc(x, y, s, 0, Math.PI * 2);
        ctx.fill();
      }
      const mx = layout === "card" ? W * 0.27 : W * 0.58;
      const my = layout === "card" ? H * 0.2 : H * 0.17;
      const mr = H * 0.07;
      const halo = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5);
      halo.addColorStop(0, "rgba(191,219,254,0.45)");
      halo.addColorStop(1, "rgba(191,219,254,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#eef5ff";
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(160,190,235,0.35)";
      for (const [dx, dy, rr] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.15], [0.35, -0.35, 0.1]]) {
        ctx.beginPath();
        ctx.arc(mx + dx * mr, my + dy * mr, rr * mr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function range(ctx, W, H, peaks, baseY, fill, snow) {
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, baseY * H);
      for (const [px, py] of peaks) ctx.lineTo(px * W, py * H);
      ctx.lineTo(W, baseY * H);
      ctx.lineTo(W, H);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, fill[0]);
      g.addColorStop(1, fill[1]);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.fillStyle = snow;
      for (let k = 1; k < peaks.length - 1; k++) {
        const [px, py] = peaks[k];
        const [lx, ly] = peaks[k - 1];
        const [rx, ry] = peaks[k + 1];
        if (py > ly || py > ry) continue;
        const t = 0.28;
        const X = px * W;
        const Y = py * H;
        const L = [X + (lx * W - X) * t, Y + (ly * H - Y) * t];
        const R = [X + (rx * W - X) * t, Y + (ry * H - Y) * t];
        ctx.beginPath();
        ctx.moveTo(X, Y);
        ctx.lineTo(R[0], R[1]);
        ctx.lineTo(R[0] - (R[0] - X) * 0.3, R[1] - (R[1] - Y) * 0.15);
        ctx.lineTo(X + (R[0] - X) * 0.1, R[1] + 4);
        ctx.lineTo(X - (X - L[0]) * 0.35, L[1] - (L[1] - Y) * 0.2);
        ctx.lineTo(L[0], L[1]);
        ctx.closePath();
        ctx.fill();
      }
    }
    function pine(ctx, x, baseY, h, color = "#0f3a4a") {
      const w = h * 0.42;
      ctx.fillStyle = "#2a1a0e";
      ctx.fillRect(x - h * 0.03, baseY - h * 0.12, h * 0.06, h * 0.14);
      for (let k = 0; k < 3; k++) {
        const top = baseY - h + k * h * 0.22;
        const bot = baseY - h * 0.1 - (2 - k) * h * 0.17;
        const ww = w * (0.55 + k * 0.22);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x + ww, bot);
        ctx.lineTo(x - ww, bot);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(225,236,255,0.85)";
        ctx.beginPath();
        ctx.moveTo(x + ww, bot);
        ctx.quadraticCurveTo(x, bot - h * 0.05, x - ww, bot);
        ctx.quadraticCurveTo(x, bot - h * 0.015, x + ww, bot);
        ctx.fill();
        ctx.fillStyle = "rgba(235,243,255,0.92)";
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x + ww * 0.22, top + (bot - top) * 0.22);
        ctx.quadraticCurveTo(x, top + (bot - top) * 0.3, x - ww * 0.22, top + (bot - top) * 0.22);
        ctx.closePath();
        ctx.fill();
      }
    }
    function chalet(ctx, cx, baseY, s) {
      const w = 230 * s;
      const h = 120 * s;
      const left = cx - w / 2;
      const top = baseY - h;
      const glow = ctx.createRadialGradient(cx, baseY, 10, cx, baseY, w);
      glow.addColorStop(0, "rgba(255,190,90,0.35)");
      glow.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(cx - w * 1.2, baseY - h * 1.5, w * 2.4, h * 2);
      ctx.fillStyle = "#3d2a1e";
      ctx.fillRect(cx + w * 0.22, top - h * 0.75, w * 0.09, h * 0.5);
      ctx.fillStyle = "#eef4ff";
      ctx.fillRect(cx + w * 0.205, top - h * 0.8, w * 0.12, h * 0.07);
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = `rgba(200,215,240,${0.22 - k * 0.032})`;
        ctx.beginPath();
        ctx.arc(cx + w * 0.27 + k * 8 * s + Math.sin(k * 1.3) * 7 * s, top - h * 0.88 - k * 13 * s, (7 + k * 2.5) * s, 0, Math.PI * 2);
        ctx.fill();
      }
      const wood = ctx.createLinearGradient(left, 0, left + w, 0);
      wood.addColorStop(0, "#5a3418");
      wood.addColorStop(1, "#7a4a24");
      ctx.fillStyle = wood;
      ctx.fillRect(left, top, w, h);
      ctx.strokeStyle = "rgba(30,15,5,0.45)";
      ctx.lineWidth = 2 * s;
      for (let y = top + 14 * s; y < baseY; y += 14 * s) {
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + w, y);
        ctx.stroke();
      }
      const win = (x, y, ww, hh) => {
        const g = ctx.createRadialGradient(x + ww / 2, y + hh / 2, 2, x + ww / 2, y + hh / 2, ww * 1.6);
        g.addColorStop(0, "rgba(255,200,100,0.55)");
        g.addColorStop(1, "rgba(255,200,100,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - ww, y - hh, ww * 3, hh * 3);
        ctx.fillStyle = "#ffd36b";
        ctx.fillRect(x, y, ww, hh);
        ctx.strokeStyle = "#3b2312";
        ctx.lineWidth = 3 * s;
        ctx.strokeRect(x, y, ww, hh);
        ctx.beginPath();
        ctx.moveTo(x + ww / 2, y);
        ctx.lineTo(x + ww / 2, y + hh);
        ctx.moveTo(x, y + hh / 2);
        ctx.lineTo(x + ww, y + hh / 2);
        ctx.stroke();
        ctx.fillStyle = "#1e40af";
        ctx.fillRect(x - ww * 0.32, y, ww * 0.26, hh);
        ctx.fillRect(x + ww * 1.06, y, ww * 0.26, hh);
      };
      win(left + w * 0.12, top + h * 0.28, w * 0.16, h * 0.32);
      win(left + w * 0.72, top + h * 0.28, w * 0.16, h * 0.32);
      ctx.fillStyle = "#3b2312";
      ctx.fillRect(cx - w * 0.08, top + h * 0.4, w * 0.16, h * 0.6);
      ctx.fillStyle = "#ffd36b";
      ctx.beginPath();
      ctx.arc(cx + w * 0.045, top + h * 0.72, 3 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6a3d1c";
      ctx.beginPath();
      ctx.moveTo(left - 4 * s, top);
      ctx.lineTo(cx, top - h * 0.62);
      ctx.lineTo(left + w + 4 * s, top);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd36b";
      ctx.beginPath();
      ctx.arc(cx, top - h * 0.24, h * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3b2312";
      ctx.lineWidth = 3 * s;
      ctx.stroke();
      ctx.fillStyle = "#2b1a0d";
      ctx.beginPath();
      ctx.moveTo(left - w * 0.14, top + h * 0.06);
      ctx.lineTo(cx, top - h * 0.72);
      ctx.lineTo(left + w * 1.14, top + h * 0.06);
      ctx.lineTo(left + w * 1.1, top + h * 0.12);
      ctx.lineTo(cx, top - h * 0.6);
      ctx.lineTo(left - w * 0.1, top + h * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f1f6ff";
      ctx.beginPath();
      ctx.moveTo(left - w * 0.16, top + h * 0.04);
      ctx.lineTo(cx, top - h * 0.8);
      ctx.lineTo(left + w * 1.16, top + h * 0.04);
      ctx.quadraticCurveTo(left + w * 1.1, top + h * 0, left + w * 1.06, top - h * 0.02);
      ctx.lineTo(cx, top - h * 0.66);
      ctx.lineTo(left - w * 0.06, top - h * 0.02);
      ctx.quadraticCurveTo(left - w * 0.1, top + h * 0, left - w * 0.16, top + h * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(225,238,255,0.9)";
      for (let k = 0; k < 9; k++) {
        const x = left - w * 0.08 + k * (w * 1.16) / 8;
        ctx.beginPath();
        ctx.moveTo(x - 3 * s, top + h * 0.1);
        ctx.lineTo(x + 3 * s, top + h * 0.1);
        ctx.lineTo(x, top + h * 0.1 + (6 + k % 3 * 5) * s);
        ctx.closePath();
        ctx.fill();
      }
    }
    function tartiflette(ctx, cx, cy, rx) {
      const ry = rx * 0.42;
      ctx.fillStyle = "rgba(5,15,40,0.45)";
      ctx.beginPath();
      ctx.ellipse(cx + 6, cy + ry * 0.55, rx * 1.12, ry * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7a4a24";
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.35, rx * 1.28, ry * 1.05, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9a6234";
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.25, rx * 1.24, ry * 0.98, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1c1c22";
      ctx.beginPath();
      ctx.ellipse(cx - rx * 1.08, cy + ry * 0.1, rx * 0.14, ry * 0.3, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + rx * 1.08, cy + ry * 0.1, rx * 0.14, ry * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#222229";
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.3, rx, ry, 0, 0, Math.PI);
      ctx.lineTo(cx - rx, cy);
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - rx, cy, rx * 2, ry * 0.3);
      ctx.fillStyle = "#3a3a44";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.9, ry * 0.82, 0, 0, Math.PI * 2);
      ctx.clip();
      const cheese = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.2, 4, cx, cy, rx);
      cheese.addColorStop(0, "#ffe38a");
      cheese.addColorStop(0.6, "#f2b84b");
      cheese.addColorStop(1, "#c97b26");
      ctx.fillStyle = cheese;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      const r = rng(42);
      for (let k = 0; k < 9; k++) {
        const x = cx + (r() - 0.5) * rx * 1.5;
        const y = cy + (r() - 0.5) * ry * 1.3;
        ctx.fillStyle = "#f6d77e";
        ctx.beginPath();
        ctx.ellipse(x, y, rx * 0.11, ry * 0.17, r() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,248,215,0.6)";
        ctx.beginPath();
        ctx.ellipse(x - rx * 0.03, y - ry * 0.05, rx * 0.05, ry * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let k = 0; k < 18; k++) {
        ctx.fillStyle = `rgba(${150 + r() * 40},${80 + r() * 30},20,${0.35 + r() * 0.35})`;
        ctx.beginPath();
        ctx.ellipse(cx + (r() - 0.5) * rx * 1.6, cy + (r() - 0.5) * ry * 1.4, rx * (0.04 + r() * 0.07), ry * (0.05 + r() * 0.08), r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let k = 0; k < 9; k++) {
        const x = cx + (r() - 0.5) * rx * 1.5;
        const y = cy + (r() - 0.5) * ry * 1.3;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(r() * Math.PI);
        ctx.fillStyle = "#b5523a";
        ctx.fillRect(-rx * 0.06, -ry * 0.07, rx * 0.12, ry * 0.14);
        ctx.fillStyle = "#f0c4a8";
        ctx.fillRect(-rx * 0.06, -ry * 0.07, rx * 0.12, ry * 0.045);
        ctx.restore();
      }
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = "rgba(255,245,200,0.55)";
        ctx.beginPath();
        ctx.ellipse(cx + (r() - 0.5) * rx * 1.3, cy + (r() - 0.6) * ry, rx * 0.08, ry * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let k = 0; k < 14; k++) {
        ctx.fillStyle = "#3f8f3a";
        ctx.fillRect(cx + (r() - 0.5) * rx * 1.4, cy + (r() - 0.5) * ry * 1.2, 3, 2);
      }
      ctx.restore();
      ctx.strokeStyle = "rgba(235,243,255,0.55)";
      ctx.lineWidth = Math.max(2, rx * 0.035);
      ctx.lineCap = "round";
      for (const dx of [-0.35, 0, 0.35]) {
        const x = cx + dx * rx;
        ctx.beginPath();
        ctx.moveTo(x, cy - ry * 0.6);
        ctx.bezierCurveTo(x - rx * 0.12, cy - ry * 1.3, x + rx * 0.12, cy - ry * 1.7, x - rx * 0.02, cy - ry * 2.4);
        ctx.stroke();
      }
    }
    function snowfall(ctx, W, H) {
      const r = rng(99);
      for (let k = 0; k < 140; k++) {
        const s = r() * 2.4 + 0.6;
        ctx.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`;
        ctx.beginPath();
        ctx.arc(r() * W, r() * H, s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function renderScene(W, H, layout = "banner") {
      const key = `${W}x${H}:${layout}`;
      if (cache.has(key)) return cache.get(key);
      const canvas = canvasLib.createCanvas(W, H);
      const ctx = canvas.getContext("2d");
      sky(ctx, W, H, layout);
      range(ctx, W, H, [[0, 0.62], [0.08, 0.4], [0.17, 0.55], [0.27, 0.3], [0.38, 0.52], [0.5, 0.36], [0.6, 0.5], [0.72, 0.24], [0.84, 0.46], [0.93, 0.32], [1, 0.45]], 0.6, ["#2c4f9a", "#183a7a"], "rgba(226,236,255,0.95)");
      range(ctx, W, H, [[0, 0.72], [0.12, 0.55], [0.24, 0.68], [0.36, 0.5], [0.5, 0.7], [0.63, 0.52], [0.76, 0.66], [0.88, 0.48], [1, 0.62]], 0.72, ["#16306a", "#0d2252"], "rgba(210,225,250,0.9)");
      const groundY = H * 0.84;
      const sg = ctx.createLinearGradient(0, groundY - 30, 0, H);
      sg.addColorStop(0, "#dce8fb");
      sg.addColorStop(1, "#9db8e6");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, groundY + 10);
      ctx.bezierCurveTo(W * 0.3, groundY - 25, W * 0.6, groundY + 20, W, groundY - 15);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      const s = H / 400;
      if (layout === "banner") {
        for (const [x, h] of [[0.62, 120], [0.66, 90], [0.97, 140], [0.995, 100], [0.7, 70]]) pine(ctx, W * x, groundY + 6, h * s);
        chalet(ctx, W * 0.83, groundY + 4, 1.05 * s);
        pine(ctx, W * 0.715, groundY + 14, 105 * s, "#0c3040");
        tartiflette(ctx, W * 0.655, H * 0.835, 82 * s);
      } else {
        for (const [x, h] of [[0.05, 140], [0.1, 100], [0.9, 130], [0.95, 160], [0.2, 80]]) pine(ctx, W * x, groundY + 6, h * s);
        chalet(ctx, W * 0.8, groundY + 4, 0.85 * s);
        tartiflette(ctx, W * 0.2, H * 0.83, 72 * s);
      }
      snowfall(ctx, W, H);
      cache.set(key, canvas);
      return canvas;
    }
    module2.exports = { renderScene, available: () => !!canvasLib };
  }
});

// src/utils/card.js
var require_card = __commonJS({
  "src/utils/card.js"(exports2, module2) {
    var { AttachmentBuilder } = require("discord.js");
    var canvasLib = null;
    try {
      canvasLib = require("@napi-rs/canvas");
    } catch {
      console.warn("[images] @napi-rs/canvas indisponible : cartes et banni\xE8res d\xE9sactiv\xE9es.");
    }
    var { renderScene } = require_scene();
    var FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
    var noEmoji = (s) => String(s ?? "").replace(/[\p{Extended_Pictographic}️‍]/gu, "").replace(/\s+/g, " ").trim();
    async function fetchImage(url) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Image introuvable (${res.status})`);
      return canvasLib.loadImage(Buffer.from(await res.arrayBuffer()));
    }
    function roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
    function fitText(ctx, text, maxWidth, size, weight = "bold") {
      let s = size;
      do {
        ctx.font = `${weight} ${s}px ${FONT}`;
        s -= 2;
      } while (ctx.measureText(text).width > maxWidth && s > 14);
    }
    function spaced(ctx, text, x, y, spacing, align = "center") {
      const chars = [...text];
      const width = chars.reduce((w, c) => w + ctx.measureText(c).width, 0) + spacing * (chars.length - 1);
      let cx = align === "center" ? x - width / 2 : x;
      const prev = ctx.textAlign;
      ctx.textAlign = "left";
      for (const c of chars) {
        ctx.fillText(c, cx, y);
        cx += ctx.measureText(c).width + spacing;
      }
      ctx.textAlign = prev;
    }
    async function drawBackground(ctx, W, H, background, { theme = "montagne", layout = "banner" } = {}) {
      if (background) {
        try {
          const img = await fetchImage(background);
          const scale = Math.max(W / img.width, H / img.height);
          ctx.drawImage(img, (W - img.width * scale) / 2, (H - img.height * scale) / 2, img.width * scale, img.height * scale);
          const ov = ctx.createLinearGradient(0, 0, W, 0);
          ov.addColorStop(0, "rgba(4,10,30,0.88)");
          ov.addColorStop(0.6, "rgba(10,30,80,0.6)");
          ov.addColorStop(1, "rgba(30,64,175,0.35)");
          ctx.fillStyle = ov;
          ctx.fillRect(0, 0, W, H);
          return;
        } catch (e) {
          console.warn("[images] Fond non charg\xE9 :", e.message);
        }
      }
      if (theme !== "simple") {
        try {
          ctx.drawImage(renderScene(W, H, layout), 0, 0);
          if (layout === "banner") {
            const ov = ctx.createLinearGradient(0, 0, W * 0.62, 0);
            ov.addColorStop(0, "rgba(3,8,28,0.82)");
            ov.addColorStop(0.7, "rgba(5,14,45,0.45)");
            ov.addColorStop(1, "rgba(5,14,45,0)");
            ctx.fillStyle = ov;
            ctx.fillRect(0, 0, W, H);
          } else {
            const ov = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.45);
            ov.addColorStop(0, "rgba(3,8,28,0.7)");
            ov.addColorStop(1, "rgba(3,8,28,0.15)");
            ctx.fillStyle = ov;
            ctx.fillRect(0, 0, W, H);
          }
          return;
        } catch (e) {
          console.warn("[images] Sc\xE8ne non dessin\xE9e :", e.message);
        }
      }
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#060f2b");
      g.addColorStop(0.5, "#132f7a");
      g.addColorStop(1, "#2563eb");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (const [x, y, r, a] of [[W * 0.1, H * 0.1, H * 0.6, 0.22], [W * 0.92, H * 0.95, H * 0.75, 0.28], [W * 0.75, 0, H * 0.35, 0.15]]) {
        const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, `rgba(96,165,250,${a})`);
        rg.addColorStop(1, "rgba(96,165,250,0)");
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.save();
      ctx.strokeStyle = "rgba(147,197,253,0.06)";
      ctx.lineWidth = 2;
      for (let x = -H; x < W; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.lineTo(x + H, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    async function drawCircleImage(ctx, url, cx, cy, r) {
      ctx.save();
      ctx.shadowColor = "#3b82f6";
      ctx.shadowBlur = 45;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
      ctx.fillStyle = "#3b82f6";
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#1e3a8a";
      ctx.fill();
      if (!url) return;
      try {
        const img = await fetchImage(url);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
        ctx.restore();
      } catch {
      }
    }
    async function makeCard(member, { background, title = "BIENVENUE", subtitle = "", brandName = "", theme = "montagne" } = {}) {
      if (!canvasLib) throw new Error("canvas indisponible");
      const W = 1100;
      const H = 450;
      const canvas = canvasLib.createCanvas(W, H);
      const ctx = canvas.getContext("2d");
      await drawBackground(ctx, W, H, background, { theme, layout: "card" });
      roundRect(ctx, 22, 22, W - 44, H - 44, 28);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(96,165,250,0.95)";
      ctx.stroke();
      if (brandName) {
        ctx.fillStyle = "#93c5fd";
        ctx.font = `bold 20px ${FONT}`;
        spaced(ctx, noEmoji(brandName).toUpperCase(), W / 2, 50 + 8, 6);
      }
      await drawCircleImage(ctx, member.user.displayAvatarURL({ extension: "png", size: 256 }), W / 2, 165, 88);
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 8;
      ctx.fillStyle = "#ffffff";
      const t = noEmoji(title);
      fitText(ctx, t, W - 140, 60);
      ctx.fillText(t, W / 2, 322);
      const name = noEmoji(member.displayName ?? member.user.username) || member.user.username;
      ctx.fillStyle = "#93c5fd";
      fitText(ctx, name, W - 160, 38, "600");
      ctx.fillText(name, W / 2, 370);
      if (subtitle) {
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        const s = noEmoji(subtitle);
        fitText(ctx, s, W - 160, 24, "normal");
        ctx.fillText(s, W / 2, 408);
      }
      return canvas.encode("png");
    }
    function wrapTitle(ctx, text, maxW, size, minSingle = 44) {
      ctx.font = `900 ${size}px ${FONT}`;
      let sz = size;
      while (ctx.measureText(text).width > maxW && sz > minSingle) {
        sz -= 2;
        ctx.font = `900 ${sz}px ${FONT}`;
      }
      if (ctx.measureText(text).width <= maxW) return { lines: [text], size: sz };
      const words = text.split(" ");
      let best = [text, ""];
      let bestDiff = Infinity;
      for (let k = 1; k < words.length; k++) {
        const a = words.slice(0, k).join(" ");
        const b = words.slice(k).join(" ");
        const d = Math.abs(a.length - b.length);
        if (d < bestDiff) {
          bestDiff = d;
          best = [a, b];
        }
      }
      sz = size * 0.82;
      ctx.font = `900 ${sz}px ${FONT}`;
      while (Math.max(...best.map((l) => ctx.measureText(l).width)) > maxW && sz > 18) {
        sz -= 2;
        ctx.font = `900 ${sz}px ${FONT}`;
      }
      return { lines: best, size: sz };
    }
    async function makeBanner({ title, subtitle = "", kicker = "", logo = null, background = null, theme = "montagne" } = {}) {
      if (!canvasLib) throw new Error("canvas indisponible");
      const W = 1200;
      const H = 400;
      const canvas = canvasLib.createCanvas(W, H);
      const ctx = canvas.getContext("2d");
      await drawBackground(ctx, W, H, background, { theme, layout: "banner" });
      const bar = ctx.createLinearGradient(0, 0, W, 0);
      bar.addColorStop(0, "#1d4ed8");
      bar.addColorStop(0.5, "#60a5fa");
      bar.addColorStop(1, "#1d4ed8");
      ctx.fillStyle = bar;
      ctx.fillRect(0, H - 8, W, 8);
      const x = 64;
      const maxW = theme === "simple" && !background ? W - 140 : 520;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      const t = noEmoji(title).toUpperCase();
      const { lines, size } = wrapTitle(ctx, t, maxW, 64);
      const titleH = lines.length * size * 1.02;
      const blockH = 52 + titleH + (subtitle ? 44 : 0) + 22;
      let y = Math.max(40, (H - blockH) / 2 - 6);
      let kx = x;
      if (logo) {
        await drawCircleImage(ctx, logo, x + 22, y + 20, 22);
        kx = x + 58;
      }
      if (kicker) {
        const k = noEmoji(kicker).toUpperCase();
        ctx.font = `bold 19px ${FONT}`;
        const kw = [...k].reduce((w, c) => w + ctx.measureText(c).width, 0) + 4 * ([...k].length - 1);
        roundRect(ctx, kx, y + 2, kw + 30, 36, 18);
        ctx.fillStyle = "rgba(59,130,246,0.4)";
        ctx.fill();
        ctx.strokeStyle = "rgba(147,197,253,0.85)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#dbeafe";
        spaced(ctx, k, kx + 15, y + 27, 4, "left");
      }
      y += 52;
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${size}px ${FONT}`;
      for (const line of lines) {
        y += size * 0.95;
        ctx.fillText(line, x, y);
        y += size * 0.07;
      }
      if (subtitle) {
        ctx.shadowBlur = 8;
        ctx.fillStyle = "rgba(219,234,254,0.95)";
        const s2 = noEmoji(subtitle);
        fitText(ctx, s2, maxW, 27, "500");
        y += 40;
        ctx.fillText(s2, x, y);
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#60a5fa";
      roundRect(ctx, x, y + 18, 90, 6, 3);
      ctx.fill();
      return canvas.encode("png");
    }
    async function bannerFor(guild, { title, subtitle, kicker, custom, name = "banniere.png" }) {
      const db = require_db();
      const b = db.get(guild.id).brand;
      if (custom) return { files: [], url: custom };
      try {
        const logo = b.logo && /^https?:/.test(b.logo) && b.logo || guild.iconURL({ extension: "png", size: 256 });
        const buf = await makeBanner({ title, subtitle, kicker: kicker ?? b.name, logo, background: b.banner, theme: b.theme });
        return { files: [new AttachmentBuilder(buf, { name })], url: `attachment://${name}` };
      } catch (e) {
        console.warn("[images] Banni\xE8re non g\xE9n\xE9r\xE9e :", e.message);
        return { files: [], url: b.banner || null };
      }
    }
    module2.exports = { makeCard, makeBanner, bannerFor, canvasAvailable: () => !!canvasLib };
  }
});

// src/utils/welcome.js
var require_welcome = __commonJS({
  "src/utils/welcome.js"(exports2, module2) {
    var { AttachmentBuilder } = require("discord.js");
    var db = require_db();
    var { base, branded, fill, isUrl } = require_embed();
    var { makeCard } = require_card();
    async function sendWelcome(member) {
      const w = db.get(member.guild.id).welcome;
      const channel = member.guild.channels.cache.get(w.channel);
      if (!channel) return false;
      const e = branded(member.guild, "Nouveau membre").setTitle(fill(w.title, member)).setDescription(fill(w.message, member));
      const files = [];
      if (w.card) {
        try {
          const buf = await makeCard(member, {
            background: w.background || db.get(member.guild.id).brand.banner,
            title: fill(w.cardTitle, member),
            subtitle: fill(w.cardSubtitle, member),
            brandName: db.get(member.guild.id).brand.name,
            theme: db.get(member.guild.id).brand.theme
          });
          files.push(new AttachmentBuilder(buf, { name: "bienvenue.png" }));
          e.setImage("attachment://bienvenue.png");
        } catch (err) {
          console.warn("[accueil] Carte non g\xE9n\xE9r\xE9e :", err.message);
          e.setThumbnail(member.displayAvatarURL({ size: 256 }));
          if (isUrl(w.background)) e.setImage(w.background);
        }
      } else {
        e.setThumbnail(member.displayAvatarURL({ size: 256 }));
        if (isUrl(w.background)) e.setImage(w.background);
      }
      await channel.send({
        content: w.mention ? `${member}` : void 0,
        embeds: [e],
        files,
        allowedMentions: { users: [member.id] }
      });
      return true;
    }
    async function sendWelcomeDM(member) {
      const w = db.get(member.guild.id).welcome;
      if (!w.dm || !w.dmMessage) return;
      const e = branded(member.guild).setDescription(fill(w.dmMessage, member));
      await member.send({ embeds: [e] }).catch(() => {
      });
    }
    async function sendGoodbye(member) {
      const g = db.get(member.guild.id).goodbye;
      const channel = member.guild.channels.cache.get(g.channel);
      if (!channel) return false;
      const e = branded(member.guild, "D\xE9part").setTitle(fill(g.title, member)).setDescription(fill(g.message, member)).setThumbnail(member.user.displayAvatarURL({ size: 256 }));
      await channel.send({ embeds: [e] });
      return true;
    }
    module2.exports = { sendWelcome, sendWelcomeDM, sendGoodbye };
  }
});

// src/commands/accueil.js
var require_accueil = __commonJS({
  "src/commands/accueil.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      ChannelType,
      ModalBuilder,
      TextInputBuilder,
      TextInputStyle,
      ActionRowBuilder,
      MessageFlags
    } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, isUrl, base, fill } = require_embed();
    var { sendWelcome, sendWelcomeDM } = require_welcome();
    var VARS = "`{user}` mention \u2022 `{username}` pseudo \u2022 `{tag}` nom d'utilisateur \u2022 `{server}` nom du serveur \u2022 `{membercount}` nombre de membres";
    var input = (id, label, value, style = TextInputStyle.Short, max = 256, required = true) => {
      const t = new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setMaxLength(max).setRequired(required);
      if (value) t.setValue(String(value).slice(0, max));
      return new ActionRowBuilder().addComponents(t);
    };
    module2.exports = {
      prefix: "accueil",
      data: new SlashCommandBuilder().setName("accueil").setDescription("Configurer le message d'accueil").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addSubcommand((s) => s.setName("salon").setDescription("Salon o\xF9 envoyer l'accueil").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true))).addSubcommand((s) => s.setName("message").setDescription("Modifier les textes (titre, message, textes de la carte)")).addSubcommand((s) => s.setName("image").setDescription("Image de fond de la carte (laisser vide = d\xE9grad\xE9 bleu)").addStringOption((o) => o.setName("lien").setDescription("Lien direct vers une image .png / .jpg"))).addSubcommand((s) => s.setName("carte").setDescription("Activer / d\xE9sactiver la carte image personnalis\xE9e").addBooleanOption((o) => o.setName("actif").setDescription("Oui / Non").setRequired(true))).addSubcommand((s) => s.setName("mention").setDescription("Mentionner le nouveau membre au-dessus du message").addBooleanOption((o) => o.setName("actif").setDescription("Oui / Non").setRequired(true))).addSubcommand((s) => s.setName("mp").setDescription("Message priv\xE9 envoy\xE9 au nouveau membre").addBooleanOption((o) => o.setName("actif").setDescription("Oui / Non").setRequired(true)).addStringOption((o) => o.setName("message").setDescription("Texte du MP (variables accept\xE9es, \\n = retour \xE0 la ligne)").setMaxLength(1500))).addSubcommand((s) => s.setName("activer").setDescription("Activer / d\xE9sactiver l'accueil").addBooleanOption((o) => o.setName("actif").setDescription("Oui / Non").setRequired(true))).addSubcommand((s) => s.setName("test").setDescription("Simuler ton arriv\xE9e pour voir le rendu")),
      async execute(i) {
        const w = db.get(i.guildId).welcome;
        const sub = i.options.getSubcommand();
        if (sub === "salon") {
          w.channel = i.options.getChannel("salon").id;
          db.save();
          return reply(i, ok(`Les messages d'accueil seront envoy\xE9s dans <#${w.channel}>.${w.enabled ? "" : "\nPense \xE0 faire `/accueil activer actif:Oui`."}`));
        }
        if (sub === "message") {
          const modal = new ModalBuilder().setCustomId("accueil:modal").setTitle("Message d'accueil").addComponents(
            input("title", "Titre de l'embed", w.title),
            input("message", "Message ({user} {server} {membercount}\u2026)", w.message, TextInputStyle.Paragraph, 4e3),
            input("cardTitle", "Grand texte de la carte", w.cardTitle, TextInputStyle.Short, 40),
            input("cardSubtitle", "Petit texte de la carte", w.cardSubtitle, TextInputStyle.Short, 80, false)
          );
          return i.showModal(modal);
        }
        if (sub === "image") {
          const lien = i.options.getString("lien");
          if (lien && !isUrl(lien)) return reply(i, err("Ce lien ne ressemble pas \xE0 une adresse d'image valide."));
          w.background = lien || null;
          db.save();
          return reply(i, ok(lien ? "Image de fond enregistr\xE9e. Fais `/accueil test` pour voir le rendu." : "Image retir\xE9e : la carte utilisera le d\xE9grad\xE9 bleu."));
        }
        if (sub === "carte") {
          w.card = i.options.getBoolean("actif");
          db.save();
          return reply(i, ok(`Carte image ${w.card ? "activ\xE9e" : "d\xE9sactiv\xE9e"}.`));
        }
        if (sub === "mention") {
          w.mention = i.options.getBoolean("actif");
          db.save();
          return reply(i, ok(`Mention du nouveau membre ${w.mention ? "activ\xE9e" : "d\xE9sactiv\xE9e"}.`));
        }
        if (sub === "mp") {
          w.dm = i.options.getBoolean("actif");
          const msg = i.options.getString("message");
          if (msg) w.dmMessage = msg;
          db.save();
          return reply(i, ok(`Message priv\xE9 de bienvenue ${w.dm ? "activ\xE9" : "d\xE9sactiv\xE9"}.`));
        }
        if (sub === "activer") {
          w.enabled = i.options.getBoolean("actif");
          db.save();
          if (w.enabled && !w.channel) return reply(i, ok("Accueil activ\xE9, mais aucun salon d\xE9fini : fais `/accueil salon`."));
          return reply(i, ok(`Accueil ${w.enabled ? "activ\xE9" : "d\xE9sactiv\xE9"}.`));
        }
        if (sub === "test") {
          if (!w.channel) return reply(i, err("Aucun salon d\xE9fini. Fais d'abord `/accueil salon`."));
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          await sendWelcome(i.member);
          await sendWelcomeDM(i.member);
          return reply(i, ok(`Message de test envoy\xE9 dans <#${w.channel}>.`));
        }
      },
      async handleComponent(i) {
        if (i.customId !== "accueil:modal") return;
        const w = db.get(i.guildId).welcome;
        w.title = i.fields.getTextInputValue("title");
        w.message = i.fields.getTextInputValue("message");
        w.cardTitle = i.fields.getTextInputValue("cardTitle");
        w.cardSubtitle = i.fields.getTextInputValue("cardSubtitle");
        db.save();
        const preview = base(i.guild).setTitle(fill(w.title, i.member)).setDescription(fill(w.message, i.member));
        return i.reply({
          embeds: [ok(`Textes enregistr\xE9s. Aper\xE7u ci-dessous.

**Variables :** ${VARS}`), preview],
          flags: MessageFlags.Ephemeral
        });
      }
    };
  }
});

// src/commands/aide.js
var require_aide = __commonJS({
  "src/commands/aide.js"(exports2, module2) {
    var { SlashCommandBuilder } = require("discord.js");
    var { reply, branded, brand } = require_embed();
    module2.exports = {
      data: new SlashCommandBuilder().setName("aide").setDescription("Liste des commandes du bot"),
      async execute(i) {
        const e = branded(i.guild, "Aide").setTitle(`\u{1F4D8} Commandes du bot ${brand(i.guild).name}`).setDescription("\u{1F680} **Pour d\xE9marrer : tape `/setup`** \u2014 tout se r\xE8gle avec des menus, ou en un clic avec \xAB Tout cr\xE9er automatiquement \xBB.").addFields(
          { name: "\u{1F3E2} Entreprise", value: "`/entreprise identite | roles | salons | voir | apercu`\n`/ouverture` ouvert / ferm\xE9 / pause / livraisons / \xE9v\xE9nement\n`/carte ajouter | retirer | publier`" },
          { name: "\u{1F4CA} Quotas", value: "`/moi` ta fiche : quota, classement (visible par toi seul)\n`/quota` panneau des responsables : employ\xE9 \u2192 nombre de ventes par menu (ou vente libre nombre \xD7 prix) \u2192 montant calcul\xE9 automatiquement" },
          { name: "\u{1F4C1} Dossiers & paie", value: "Chaque candidat a un **dossier priv\xE9** (carte d'identit\xE9, fiche \xE9pingl\xE9e, fiches de paie)\n`/dossier creer | voir | liste | photo | depart`\n`/paie voir` mes fiches de paie \xB7 `/paie bouton` bouton \xAB envoyer toutes les fiches \xBB \xB7 fiches cr\xE9\xE9es \xE0 \xAB \u{1F504} Nouvelle semaine \xBB dans `/quota`" },
          { name: "\u{1F9FA} Blanchiment", value: "`/blanchiment panel | liste | reglages` \u2014 frais perdus et d\xE9lai avant r\xE9cup\xE9ration" },
          { name: "\u{1F4BC} Recrutement & service", value: "`/recrutement panel | statut` (candidatures avec Accepter / Refuser)\n`/service panel | en-service | classement | forcer-fin | reset`" },
          { name: "\u{1F44B} Accueil & d\xE9part", value: "`/accueil salon | message | image | carte | mention | mp | activer | test`\n`/depart salon | message | activer | test`\n`/autorole ajouter | retirer | liste`" },
          { name: "\u{1F3AB} Tickets", value: "`/ticket-config categorie-ajouter` (avec le r\xF4le \xE0 pinger)\n`/ticket-config staff | transcripts | panel | categories`\n`/ticket ajouter | retirer | renommer | fermer`" },
          { name: "\u{1F4E2} Annonces & r\xF4les", value: "`/annonce` (style, pings, image, bouton, r\xE9actions)\n`/rolemenu` (boutons pour choisir ses r\xF4les)" },
          { name: "\u{1F6E1}\uFE0F Mod\xE9ration", value: "`/mod ban | unban | kick | mute | unmute`\n`/clear`\n`/logs salon | desactiver`" },
          { name: "\u2699\uFE0F G\xE9n\xE9ral", value: "`/config` voir la configuration\n`/aide` cette page" },
          { name: "\u{1F524} Variables de texte", value: "`{user}` `{username}` `{tag}` `{server}` `{brand}` `{membercount}` `{id}`" }
        );
        return reply(i, e);
      }
    };
  }
});

// src/utils/logs.js
var require_logs = __commonJS({
  "src/utils/logs.js"(exports2, module2) {
    var db = require_db();
    async function log(guild, embed, files = []) {
      if (!guild) return;
      const id = db.get(guild.id).logs.channel;
      const channel = id && guild.channels.cache.get(id);
      if (!channel) return;
      await channel.send({ embeds: [embed], files }).catch(() => {
      });
    }
    module2.exports = { log };
  }
});

// src/commands/annonce.js
var require_annonce = __commonJS({
  "src/commands/annonce.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      ChannelType,
      ModalBuilder,
      TextInputBuilder,
      TextInputStyle,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      MessageFlags
    } = require("discord.js");
    var { ok, err, reply, base, branded, brand, isUrl } = require_embed();
    var { bannerFor } = require_card();
    var { log } = require_logs();
    var STYLES = {
      info: { emoji: "\u{1F4E2}", label: "Annonce" },
      important: { emoji: "\u{1F6A8}", label: "Annonce importante" },
      evenement: { emoji: "\u{1F389}", label: "\xC9v\xE9nement" },
      maj: { emoji: "\u{1F6E0}\uFE0F", label: "Mise \xE0 jour" },
      recrutement: { emoji: "\u{1F4CB}", label: "Recrutement" },
      sondage: { emoji: "\u{1F4CA}", label: "Sondage" }
    };
    var pending = /* @__PURE__ */ new Map();
    module2.exports = {
      prefix: "annonce",
      data: new SlashCommandBuilder().setName("annonce").setDescription("Publier une annonce personnalis\xE9e").setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages).addChannelOption((o) => o.setName("salon").setDescription("Salon de publication").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true)).addStringOption((o) => o.setName("style").setDescription("Type d'annonce").addChoices(
        ...Object.entries(STYLES).map(([value, s]) => ({ name: `${s.emoji} ${s.label}`, value }))
      )).addRoleOption((o) => o.setName("ping").setDescription("R\xF4le \xE0 mentionner")).addRoleOption((o) => o.setName("ping2").setDescription("Deuxi\xE8me r\xF4le \xE0 mentionner")).addBooleanOption((o) => o.setName("everyone").setDescription("Mentionner @everyone")).addBooleanOption((o) => o.setName("banniere").setDescription("Banni\xE8re g\xE9n\xE9r\xE9e automatiquement avec le titre (oui par d\xE9faut)")).addStringOption((o) => o.setName("sous_titre").setDescription("Petit texte sous le titre, sur la banni\xE8re").setMaxLength(90)).addStringOption((o) => o.setName("image").setDescription("Ta propre image / banni\xE8re (remplace la banni\xE8re auto)")).addStringOption((o) => o.setName("miniature").setDescription("Lien d'une petite image en haut \xE0 droite")).addStringOption((o) => o.setName("bouton_texte").setDescription("Texte d'un bouton lien (optionnel)").setMaxLength(80)).addStringOption((o) => o.setName("bouton_lien").setDescription("Lien du bouton")).addBooleanOption((o) => o.setName("reactions").setDescription("Ajouter \u2705 / \u274C sous l'annonce (sondage)")),
      async execute(i) {
        const opts = {
          channelId: i.options.getChannel("salon").id,
          style: i.options.getString("style") || "info",
          roles: [i.options.getRole("ping"), i.options.getRole("ping2")].filter(Boolean).map((r) => r.id),
          everyone: i.options.getBoolean("everyone") || false,
          image: i.options.getString("image"),
          banner: i.options.getBoolean("banniere") ?? true,
          subtitle: i.options.getString("sous_titre"),
          thumb: i.options.getString("miniature"),
          btnText: i.options.getString("bouton_texte"),
          btnUrl: i.options.getString("bouton_lien"),
          reactions: i.options.getBoolean("reactions") || false
        };
        for (const u of [opts.image, opts.thumb, opts.btnUrl]) if (u && !isUrl(u)) return reply(i, err(`Lien invalide : ${u}`));
        if (opts.everyone && !i.memberPermissions.has(PermissionFlagsBits.MentionEveryone))
          return reply(i, err("Tu n'as pas la permission de mentionner @everyone."));
        pending.set(`${i.guildId}:${i.user.id}`, opts);
        return i.showModal(
          new ModalBuilder().setCustomId("annonce:modal").setTitle(`${STYLES[opts.style].emoji} Nouvelle annonce`).addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("titre").setLabel("Titre").setStyle(TextInputStyle.Short).setMaxLength(256).setRequired(true)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("contenu").setLabel("Contenu (markdown accept\xE9)").setStyle(TextInputStyle.Paragraph).setMaxLength(4e3).setRequired(true)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("signature").setLabel("Signature (optionnel, ex : L'\xE9quipe staff)").setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(false))
          )
        );
      },
      async handleComponent(i) {
        if (i.customId !== "annonce:modal") return;
        const key = `${i.guildId}:${i.user.id}`;
        const o = pending.get(key);
        pending.delete(key);
        if (!o) return reply(i, err("Annonce expir\xE9e, relance `/annonce`."));
        const channel = i.guild.channels.cache.get(o.channelId);
        if (!channel) return reply(i, err("Salon introuvable."));
        const s = STYLES[o.style];
        const signature = i.fields.getTextInputValue("signature");
        const titre = i.fields.getTextInputValue("titre");
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        const e = branded(i.guild, `${s.emoji} ${s.label}`).setTitle(titre).setDescription(i.fields.getTextInputValue("contenu")).setFooter({ text: signature ? `\u2014 ${signature}` : `Publi\xE9 par ${i.member.displayName} \u2022 ${brand(i.guild).name}`, iconURL: i.user.displayAvatarURL() });
        let files = [];
        if (o.image) e.setImage(o.image);
        else if (o.banner) {
          const b = await bannerFor(i.guild, { title: titre, subtitle: o.subtitle || "", kicker: `${brand(i.guild).name} \u2022 ${s.label}` });
          files = b.files;
          if (b.url) e.setImage(b.url);
        }
        if (o.thumb) e.setThumbnail(o.thumb);
        const mentions = [o.everyone ? "@everyone" : null, ...o.roles.map((r) => `<@&${r}>`)].filter(Boolean).join(" ");
        const components = o.btnText && o.btnUrl ? [new ActionRowBuilder().addComponents(new ButtonBuilder().setLabel(o.btnText).setURL(o.btnUrl).setStyle(ButtonStyle.Link))] : [];
        const msg = await channel.send({
          content: mentions || void 0,
          embeds: [e],
          files,
          components,
          allowedMentions: { parse: o.everyone ? ["everyone"] : [], roles: o.roles }
        });
        if (o.reactions) {
          await msg.react("\u2705").catch(() => {
          });
          await msg.react("\u274C").catch(() => {
          });
        }
        await log(i.guild, base(i.guild).setDescription(`\u{1F4E2} Annonce publi\xE9e par ${i.user} dans ${channel} : [voir](${msg.url})`));
        return reply(i, ok(`Annonce publi\xE9e : ${msg.url}`));
      }
    };
    module2.exports.STYLES = STYLES;
  }
});

// src/commands/autorole.js
var require_autorole = __commonJS({
  "src/commands/autorole.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, base } = require_embed();
    module2.exports = {
      data: new SlashCommandBuilder().setName("autorole").setDescription("R\xF4les donn\xE9s automatiquement aux nouveaux membres").setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles).addSubcommand((s) => s.setName("ajouter").setDescription("Ajouter un r\xF4le automatique").addRoleOption((o) => o.setName("role").setDescription("R\xF4le").setRequired(true))).addSubcommand((s) => s.setName("retirer").setDescription("Retirer un r\xF4le automatique").addRoleOption((o) => o.setName("role").setDescription("R\xF4le").setRequired(true))).addSubcommand((s) => s.setName("liste").setDescription("Voir les r\xF4les automatiques")),
      async execute(i) {
        const cfg = db.get(i.guildId);
        const sub = i.options.getSubcommand();
        if (sub === "liste") {
          const list = cfg.autoroles.map((r) => `\u2022 <@&${r}>`).join("\n") || "*Aucun r\xF4le automatique.*";
          return reply(i, base(i.guild).setTitle("\u{1F3AD} R\xF4les automatiques").setDescription(list));
        }
        const role = i.options.getRole("role");
        if (sub === "ajouter") {
          if (role.managed || role.id === i.guild.id) return reply(i, err("Ce r\xF4le ne peut pas \xEAtre donn\xE9."));
          if (role.position >= i.guild.members.me.roles.highest.position)
            return reply(i, err("Ce r\xF4le est au-dessus du r\xF4le du bot. Monte le r\xF4le du bot dans les param\xE8tres du serveur."));
          if (!cfg.autoroles.includes(role.id)) cfg.autoroles.push(role.id);
          db.save();
          return reply(i, ok(`${role} sera donn\xE9 \xE0 chaque nouveau membre.`));
        }
        cfg.autoroles = cfg.autoroles.filter((r) => r !== role.id);
        db.save();
        return reply(i, ok(`${role} n'est plus un r\xF4le automatique.`));
      }
    };
  }
});

// src/commands/blanchiment.js
var require_blanchiment = __commonJS({
  "src/commands/blanchiment.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      ChannelType,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      ModalBuilder,
      TextInputBuilder,
      TextInputStyle,
      MessageFlags,
      time
    } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, branded, brand } = require_embed();
    var { bannerFor } = require_card();
    var { log } = require_logs();
    var L = (gid) => db.get(gid).laundry;
    var money = (n) => `${Number(n).toLocaleString("fr-BE", { maximumFractionDigits: 2 })} $`;
    var num = (v) => {
      const s = String(v ?? "").replace(/\s/g, "").replace(",", ".").replace(/[^\d.]/g, "");
      const n = Number(s);
      return s && Number.isFinite(n) ? n : null;
    };
    function canUse(member) {
      const cfg = db.get(member.guild.id);
      if (member.permissions.has(PermissionFlagsBits.ManageGuild)) return true;
      const roles = [cfg.laundry.role, ...cfg.tickets.staffRoles].filter(Boolean);
      return roles.some((r) => member.roles.cache.has(r));
    }
    var isStaff = (member) => {
      const cfg = db.get(member.guild.id);
      return member.permissions.has(PermissionFlagsBits.ManageGuild) || cfg.tickets.staffRoles.some((r) => member.roles.cache.has(r));
    };
    var STATUS = { pending: "\u23F3 En cours", ready: "\u{1F7E2} Pr\xEAt \xE0 r\xE9cup\xE9rer", collected: "\u2705 R\xE9cup\xE9r\xE9" };
    function depositEmbed(guild, d) {
      const e = branded(guild, "Blanchiment").setTitle(`\u{1F9FA} D\xE9p\xF4t n\xB0${String(d.id).padStart(4, "0")}`).addFields(
        { name: "\u{1F464} D\xE9posant", value: `<@${d.userId}>${d.client ? `
${d.client}` : ""}`, inline: true },
        { name: "\u{1F4B5} Somme d\xE9pos\xE9e", value: money(d.amount), inline: true },
        { name: `\u{1F525} Frais (${d.feePct} %)`, value: `\u2212${money(d.fee)} *(perdus)*`, inline: true },
        { name: "\u{1F4B0} \xC0 r\xE9cup\xE9rer", value: `**${money(d.net)}**`, inline: true },
        { name: "\u23F0 Disponible", value: `${time(new Date(d.readyAt), "f")}
(${time(new Date(d.readyAt), "R")})`, inline: true },
        { name: "\u{1F4CC} Statut", value: STATUS[d.status] + (d.status === "collected" && d.collectedBy ? `
par <@${d.collectedBy}> ${time(new Date(d.collectedAt), "R")}` : ""), inline: true }
      );
      return e;
    }
    var depositRow = (d) => new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`blanch:collect:${d.id}`).setLabel(d.status === "collected" ? "R\xE9cup\xE9r\xE9" : d.status === "ready" ? "R\xE9cup\xE9rer l'argent" : "Pas encore disponible").setEmoji(d.status === "collected" ? "\u2705" : d.status === "ready" ? "\u{1F4B0}" : "\u23F3").setStyle(d.status === "ready" ? ButtonStyle.Primary : ButtonStyle.Secondary).setDisabled(d.status !== "ready")
    );
    async function buildLaundryPanel(guild) {
      const l = L(guild.id);
      const banner = await bannerFor(guild, { title: "Blanchiment", subtitle: `${l.fee} % de frais \u2022 r\xE9cup\xE9ration apr\xE8s ${l.hours} h` });
      const e = branded(guild, "Blanchiment").setTitle("\u{1F9FA} Blanchiment").setDescription(
        `> \u{1F4B5} Clique sur **D\xE9poser** et indique la somme
> \u{1F525} **${l.fee} %** de la somme sont **perdus** (frais)
> \u23F0 Le reste est r\xE9cup\xE9rable **${l.hours} h** apr\xE8s le d\xE9p\xF4t
> \u{1F514} Tu es pr\xE9venu quand c'est pr\xEAt, puis tu cliques sur **R\xE9cup\xE9rer**`
      );
      if (banner.url) e.setImage(banner.url);
      return {
        embeds: [e],
        files: banner.files,
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId("blanch:deposit").setLabel("D\xE9poser").setEmoji("\u{1F4B5}").setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId("blanch:mine").setLabel("Mes d\xE9p\xF4ts").setEmoji("\u{1F4CB}").setStyle(ButtonStyle.Secondary)
          )
        ]
      };
    }
    async function tick(client) {
      const now = Date.now();
      for (const guild of client.guilds.cache.values()) {
        const l = L(guild.id);
        for (const d of l.deposits) {
          if (d.status !== "pending" || d.readyAt > now) continue;
          d.status = "ready";
          db.save();
          const ch = guild.channels.cache.get(d.channelId);
          const msg = ch && d.messageId ? await ch.messages.fetch(d.messageId).catch(() => null) : null;
          if (msg) await msg.edit({ embeds: [depositEmbed(guild, d)], components: [depositRow(d)] }).catch(() => {
          });
          if (ch) await ch.send({ content: `<@${d.userId}>`, embeds: [branded(guild, "Blanchiment").setDescription(`\u{1F7E2} Le d\xE9p\xF4t **n\xB0${String(d.id).padStart(4, "0")}** est pr\xEAt : **${money(d.net)}** \xE0 r\xE9cup\xE9rer.${msg ? ` [Voir le d\xE9p\xF4t](${msg.url})` : ""}`)], allowedMentions: { users: [d.userId] } }).catch(() => {
          });
          const u = await client.users.fetch(d.userId).catch(() => null);
          await u?.send({ embeds: [branded(guild, "Blanchiment").setDescription(`\u{1F7E2} Ton d\xE9p\xF4t n\xB0${String(d.id).padStart(4, "0")} chez **${brand(guild).name}** est pr\xEAt : **${money(d.net)}**.`)] }).catch(() => {
          });
        }
      }
    }
    module2.exports = {
      prefix: "blanch",
      tick,
      buildLaundryPanel,
      depositEmbed,
      depositRow,
      data: new SlashCommandBuilder().setName("blanchiment").setDescription("Syst\xE8me de blanchiment").addSubcommand((s) => s.setName("panel").setDescription("Envoyer le panneau de d\xE9p\xF4t").addChannelOption((o) => o.setName("salon").setDescription("Salon (priv\xE9 de pr\xE9f\xE9rence)").addChannelTypes(ChannelType.GuildText).setRequired(true))).addSubcommand((s) => s.setName("liste").setDescription("D\xE9p\xF4ts en cours et pr\xEAts")).addSubcommand((s) => s.setName("reglages").setDescription("Frais, d\xE9lai et r\xF4le autoris\xE9").addNumberOption((o) => o.setName("frais").setDescription("% perdu (d\xE9faut 8)").setMinValue(0).setMaxValue(100)).addNumberOption((o) => o.setName("heures").setDescription("D\xE9lai avant r\xE9cup\xE9ration (d\xE9faut 18)").setMinValue(0).setMaxValue(720)).addRoleOption((o) => o.setName("role").setDescription("R\xF4le autoris\xE9 \xE0 d\xE9poser (en plus du staff)"))),
      async execute(i) {
        const l = L(i.guildId);
        const sub = i.options.getSubcommand();
        if (!isStaff(i.member)) return reply(i, err("R\xE9serv\xE9 au staff."));
        if (sub === "panel") {
          const ch = i.options.getChannel("salon");
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          l.channel = ch.id;
          db.save();
          await ch.send(await buildLaundryPanel(i.guild));
          return reply(i, ok(`Panneau de blanchiment envoy\xE9 dans ${ch}.`));
        }
        if (sub === "reglages") {
          const f = i.options.getNumber("frais");
          const h = i.options.getNumber("heures");
          const r = i.options.getRole("role");
          if (f !== null) l.fee = f;
          if (h !== null) l.hours = h;
          if (r) l.role = r.id;
          db.save();
          return reply(i, ok(`Frais **${l.fee} %** \xB7 d\xE9lai **${l.hours} h** \xB7 r\xF4le ${l.role ? `<@&${l.role}>` : "staff uniquement"}
_Les d\xE9p\xF4ts d\xE9j\xE0 faits gardent leurs conditions._`));
        }
        if (sub === "liste") {
          const open = l.deposits.filter((d) => d.status !== "collected");
          const sum = (st) => open.filter((d) => d.status === st).reduce((x, d) => x + d.net, 0);
          const rows = open.slice(-25).map((d) => `${d.status === "ready" ? "\u{1F7E2}" : "\u23F3"} n\xB0${String(d.id).padStart(4, "0")} <@${d.userId}> \u2014 ${money(d.amount)} \u2192 **${money(d.net)}** \u2014 ${d.status === "ready" ? "pr\xEAt" : time(new Date(d.readyAt), "R")}`);
          return reply(i, branded(i.guild, "Blanchiment").setTitle("\u{1F9FA} D\xE9p\xF4ts en cours").setDescription((rows.join("\n") || "*Aucun d\xE9p\xF4t en cours.*") + `

\u23F3 En cours : **${money(sum("pending"))}**
\u{1F7E2} Pr\xEAt : **${money(sum("ready"))}**`));
        }
      },
      async handleComponent(i) {
        const [, action, arg] = i.customId.split(":");
        const l = L(i.guildId);
        if (action === "deposit") {
          if (!canUse(i.member)) return reply(i, err("Tu n'as pas acc\xE8s au blanchiment."));
          return i.showModal(
            new ModalBuilder().setCustomId("blanch:save").setTitle("Nouveau d\xE9p\xF4t").addComponents(
              new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("amount").setLabel("Somme d\xE9pos\xE9e ($)").setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder("Ex : 50000")),
              new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("client").setLabel("Pour qui ? (nom RP, optionnel)").setStyle(TextInputStyle.Short).setRequired(false).setMaxLength(60))
            )
          );
        }
        if (action === "save") {
          const amount = num(i.fields.getTextInputValue("amount"));
          if (!amount || amount <= 0) return reply(i, err("Somme invalide, ex : 50000"));
          const fee = Math.round(amount * l.fee) / 100;
          l.counter += 1;
          const d = {
            id: l.counter,
            userId: i.user.id,
            client: i.fields.getTextInputValue("client").trim() || null,
            amount,
            feePct: l.fee,
            fee,
            net: Math.round((amount - fee) * 100) / 100,
            at: Date.now(),
            readyAt: Date.now() + l.hours * 36e5,
            status: l.hours === 0 ? "ready" : "pending",
            channelId: null,
            messageId: null
          };
          const ch = l.channel && i.guild.channels.cache.get(l.channel) || i.channel;
          const msg = await ch.send({ embeds: [depositEmbed(i.guild, d)], components: [depositRow(d)] });
          d.channelId = msg.channelId;
          d.messageId = msg.id;
          l.deposits.push(d);
          if (l.deposits.length > 500) l.deposits = l.deposits.filter((x) => x.status !== "collected").concat(l.deposits.filter((x) => x.status === "collected").slice(-200));
          db.save();
          await log(i.guild, branded(i.guild, "Blanchiment").setDescription(`\u{1F9FA} ${i.user} a d\xE9pos\xE9 **${money(amount)}** (frais ${money(fee)}) \u2192 ${money(d.net)} disponible ${time(new Date(d.readyAt), "R")}`));
          return reply(i, ok(`D\xE9p\xF4t enregistr\xE9 : **${money(amount)}** \u2212 ${l.fee} % = **${money(d.net)}**, disponible ${time(new Date(d.readyAt), "R")}. [Voir](${msg.url})`));
        }
        if (action === "mine") {
          const mine = l.deposits.filter((d) => d.userId === i.user.id).slice(-15).reverse();
          return reply(
            i,
            branded(i.guild, "Blanchiment").setTitle("\u{1F4CB} Mes d\xE9p\xF4ts").setDescription(
              mine.map((d) => `${d.status === "collected" ? "\u2705" : d.status === "ready" ? "\u{1F7E2}" : "\u23F3"} n\xB0${String(d.id).padStart(4, "0")} \u2014 ${money(d.amount)} \u2192 **${money(d.net)}** \u2014 ${d.status === "pending" ? `dispo ${time(new Date(d.readyAt), "R")}` : STATUS[d.status]}`).join("\n") || "*Aucun d\xE9p\xF4t.*"
            )
          );
        }
        if (action === "collect") {
          const d = l.deposits.find((x) => String(x.id) === arg);
          if (!d) return reply(i, err("D\xE9p\xF4t introuvable."));
          if (d.userId !== i.user.id && !isStaff(i.member)) return reply(i, err("Seul le d\xE9posant (ou le staff) peut r\xE9cup\xE9rer ce d\xE9p\xF4t."));
          if (d.status === "collected") return reply(i, err("D\xE9j\xE0 r\xE9cup\xE9r\xE9."));
          if (d.readyAt > Date.now()) return reply(i, err(`Pas encore disponible : ${time(new Date(d.readyAt), "R")}.`));
          d.status = "collected";
          d.collectedBy = i.user.id;
          d.collectedAt = Date.now();
          db.save();
          await i.update({ embeds: [depositEmbed(i.guild, d)], components: [depositRow(d)] });
          await log(i.guild, branded(i.guild, "Blanchiment").setDescription(`\u{1F4B0} D\xE9p\xF4t n\xB0${String(d.id).padStart(4, "0")} r\xE9cup\xE9r\xE9 par ${i.user} : **${money(d.net)}**`));
        }
      }
    };
  }
});

// src/commands/carte.js
var require_carte = __commonJS({
  "src/commands/carte.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, branded, brand, isUrl } = require_embed();
    var { bannerFor } = require_card();
    var price = (n) => `${Number(n).toLocaleString("fr-BE")} $`;
    module2.exports = {
      data: new SlashCommandBuilder().setName("carte").setDescription("G\xE9rer et publier la carte des produits").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addSubcommand((s) => s.setName("ajouter").setDescription("Ajouter / modifier un produit").addStringOption((o) => o.setName("produit").setDescription("Nom (ex : Tartiflette maison)").setRequired(true).setMaxLength(60)).addNumberOption((o) => o.setName("prix").setDescription("Prix en $").setRequired(true).setMinValue(0)).addStringOption((o) => o.setName("categorie").setDescription("Ex : \u{1F37D}\uFE0F Plats, \u{1F964} Boissons, \u{1F370} Desserts, \u{1F4E6} Menus").setRequired(true).setMaxLength(40)).addStringOption((o) => o.setName("description").setDescription("Petite description").setMaxLength(120))).addSubcommand((s) => s.setName("retirer").setDescription("Retirer un produit").addStringOption((o) => o.setName("produit").setDescription("Produit").setRequired(true).setAutocomplete(true))).addSubcommand((s) => s.setName("publier").setDescription("Publier la carte dans un salon").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(true)).addStringOption((o) => o.setName("titre").setDescription("Titre (d\xE9faut : La carte)").setMaxLength(60)).addStringOption((o) => o.setName("image").setDescription("Ta propre banni\xE8re (sinon g\xE9n\xE9r\xE9e)"))),
      async autocomplete(i) {
        const q = i.options.getFocused().toLowerCase();
        const items = db.get(i.guildId).menu.items;
        await i.respond(items.filter((x) => x.name.toLowerCase().includes(q)).slice(0, 25).map((x) => ({ name: `${x.name} \u2014 ${price(x.price)}`, value: x.name })));
      },
      async execute(i) {
        const menu = db.get(i.guildId).menu;
        const sub = i.options.getSubcommand();
        if (sub === "ajouter") {
          const name = i.options.getString("produit");
          const item = {
            name,
            price: i.options.getNumber("prix"),
            category: i.options.getString("categorie"),
            description: i.options.getString("description")
          };
          const idx = menu.items.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
          if (idx >= 0) menu.items[idx] = item;
          else menu.items.push(item);
          db.save();
          return reply(i, ok(`**${name}** ${idx >= 0 ? "mis \xE0 jour" : "ajout\xE9"} (${price(item.price)}) dans *${item.category}*.
Publie la carte avec \`/carte publier\`.`));
        }
        if (sub === "retirer") {
          const name = i.options.getString("produit").toLowerCase();
          const before = menu.items.length;
          menu.items = menu.items.filter((x) => x.name.toLowerCase() !== name);
          if (menu.items.length === before) return reply(i, err("Produit introuvable."));
          db.save();
          return reply(i, ok("Produit retir\xE9."));
        }
        if (!menu.items.length) return reply(i, err("La carte est vide. Ajoute des produits avec `/carte ajouter`."));
        const image = i.options.getString("image");
        if (image && !isUrl(image)) return reply(i, err("Lien d'image invalide."));
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        const b = brand(i.guild);
        const titre = i.options.getString("titre") || "La carte";
        const banner = await bannerFor(i.guild, { title: titre, subtitle: b.slogan || `Les sp\xE9cialit\xE9s ${b.name}`, custom: image });
        const groups = /* @__PURE__ */ new Map();
        for (const it of menu.items) {
          if (!groups.has(it.category)) groups.set(it.category, []);
          groups.get(it.category).push(it);
        }
        const e = branded(i.guild, "Carte").setTitle(`${b.emoji ?? "\u{1F37D}\uFE0F"} ${titre} \u2014 ${b.name}`).setDescription("Commandes et livraisons : ouvre un ticket ou passe nous voir sur place !");
        for (const [cat, items] of [...groups].slice(0, 25)) {
          const value = items.map((x) => `**${x.name}** \u2027 \`${price(x.price)}\`${x.description ? `
> ${x.description}` : ""}`).join("\n").slice(0, 1024);
          e.addFields({ name: cat, value });
        }
        if (banner.url) e.setImage(banner.url);
        const msg = await i.options.getChannel("salon").send({ embeds: [e], files: banner.files });
        return reply(i, ok(`Carte publi\xE9e : ${msg.url}`));
      }
    };
  }
});

// src/commands/clear.js
var require_clear = __commonJS({
  "src/commands/clear.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");
    var { ok, err, reply, base } = require_embed();
    var { log } = require_logs();
    module2.exports = {
      data: new SlashCommandBuilder().setName("clear").setDescription("Supprimer des messages").setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages).addIntegerOption((o) => o.setName("nombre").setDescription("1 \xE0 100").setMinValue(1).setMaxValue(100).setRequired(true)).addUserOption((o) => o.setName("membre").setDescription("Seulement les messages de ce membre")),
      async execute(i) {
        const n = i.options.getInteger("nombre");
        const user = i.options.getUser("membre");
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        let msgs = await i.channel.messages.fetch({ limit: 100 });
        if (user) msgs = msgs.filter((m) => m.author.id === user.id);
        const toDelete = [...msgs.values()].slice(0, n);
        if (!toDelete.length) return reply(i, err("Aucun message \xE0 supprimer."));
        const deleted = await i.channel.bulkDelete(toDelete, true);
        await log(i.guild, base(i.guild).setDescription(`\u{1F9F9} ${i.user} a supprim\xE9 **${deleted.size}** message(s) dans ${i.channel}${user ? ` (de ${user})` : ""}.`));
        return reply(i, ok(`${deleted.size} message(s) supprim\xE9(s).${deleted.size < toDelete.length ? " (les messages de plus de 14 jours ne peuvent pas \xEAtre supprim\xE9s en masse)" : ""}`));
      }
    };
  }
});

// src/commands/config.js
var require_config = __commonJS({
  "src/commands/config.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
    var db = require_db();
    var { reply, base } = require_embed();
    var on = (b) => b ? "\u{1F7E2} Activ\xE9" : "\u{1F534} D\xE9sactiv\xE9";
    var ch = (id) => id ? `<#${id}>` : "*non d\xE9fini*";
    module2.exports = {
      data: new SlashCommandBuilder().setName("config").setDescription("Voir toute la configuration du bot sur ce serveur").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
      async execute(i) {
        const c = db.get(i.guildId);
        const e = base(i.guild).setTitle("\u2699\uFE0F Configuration du serveur").setThumbnail(i.guild.iconURL({ size: 256 }) ?? null).addFields(
          { name: "\u{1F44B} Accueil", value: `${on(c.welcome.enabled)}
Salon : ${ch(c.welcome.channel)}
Carte image : ${c.welcome.card ? "oui" : "non"}
MP : ${c.welcome.dm ? "oui" : "non"}`, inline: true },
          { name: "\u{1F6AA} D\xE9part", value: `${on(c.goodbye.enabled)}
Salon : ${ch(c.goodbye.channel)}`, inline: true },
          { name: "\u{1F4DC} Logs", value: ch(c.logs.channel), inline: true },
          { name: "\u{1F3AD} R\xF4les automatiques", value: c.autoroles.map((r) => `<@&${r}>`).join(" ") || "*aucun*", inline: true },
          {
            name: "\u{1F3AB} Tickets",
            value: `${c.tickets.categories.length} cat\xE9gorie(s) \u2022 ${Object.keys(c.tickets.open).length} ouvert(s)
Staff : ${c.tickets.staffRoles.map((r) => `<@&${r}>`).join(" ") || "*aucun*"}`,
            inline: true
          }
        );
        return reply(i, e);
      }
    };
  }
});

// src/commands/depart.js
var require_depart = __commonJS({
  "src/commands/depart.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      ChannelType,
      ModalBuilder,
      TextInputBuilder,
      TextInputStyle,
      ActionRowBuilder,
      MessageFlags
    } = require("discord.js");
    var db = require_db();
    var { ok, err, reply } = require_embed();
    var { sendGoodbye } = require_welcome();
    module2.exports = {
      prefix: "depart",
      data: new SlashCommandBuilder().setName("depart").setDescription("Configurer le message de d\xE9part").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addSubcommand((s) => s.setName("salon").setDescription("Salon des messages de d\xE9part").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText).setRequired(true))).addSubcommand((s) => s.setName("message").setDescription("Modifier le titre et le texte")).addSubcommand((s) => s.setName("activer").setDescription("Activer / d\xE9sactiver").addBooleanOption((o) => o.setName("actif").setDescription("Oui / Non").setRequired(true))).addSubcommand((s) => s.setName("test").setDescription("Voir le rendu avec ton profil")),
      async execute(i) {
        const g = db.get(i.guildId).goodbye;
        const sub = i.options.getSubcommand();
        if (sub === "salon") {
          g.channel = i.options.getChannel("salon").id;
          db.save();
          return reply(i, ok(`Les d\xE9parts seront annonc\xE9s dans <#${g.channel}>.`));
        }
        if (sub === "message") {
          return i.showModal(
            new ModalBuilder().setCustomId("depart:modal").setTitle("Message de d\xE9part").addComponents(
              new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("title").setLabel("Titre").setStyle(TextInputStyle.Short).setMaxLength(256).setValue(g.title)),
              new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("message").setLabel("Message ({username} {server} {membercount}\u2026)").setStyle(TextInputStyle.Paragraph).setMaxLength(4e3).setValue(g.message))
            )
          );
        }
        if (sub === "activer") {
          g.enabled = i.options.getBoolean("actif");
          db.save();
          return reply(i, ok(`Messages de d\xE9part ${g.enabled ? "activ\xE9s" : "d\xE9sactiv\xE9s"}.${g.enabled && !g.channel ? "\nD\xE9finis le salon avec `/depart salon`." : ""}`));
        }
        if (sub === "test") {
          if (!g.channel) return reply(i, err("Aucun salon d\xE9fini. Fais `/depart salon`."));
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          await sendGoodbye(i.member);
          return reply(i, ok(`Test envoy\xE9 dans <#${g.channel}>.`));
        }
      },
      async handleComponent(i) {
        if (i.customId !== "depart:modal") return;
        const g = db.get(i.guildId).goodbye;
        g.title = i.fields.getTextInputValue("title");
        g.message = i.fields.getTextInputValue("message");
        db.save();
        return reply(i, ok("Message de d\xE9part enregistr\xE9. Fais `/depart test` pour voir le rendu."));
      }
    };
  }
});

// src/utils/quota.js
var require_quota = __commonJS({
  "src/utils/quota.js"(exports2, module2) {
    var { PermissionFlagsBits } = require("discord.js");
    var db = require_db();
    var q = (guildId) => db.get(guildId).quota;
    var goalOf = (guildId, userId) => {
      const Q = q(guildId);
      return Q.goals[userId] ?? Q.goal;
    };
    var doneOf = (guildId, userId) => q(guildId).done[userId] || 0;
    function menus(guildId) {
      const m = db.get(guildId).menu;
      let changed = false;
      m.items.forEach((it, k) => {
        if (!it.id) {
          it.id = Date.now().toString(36) + k + Math.random().toString(36).slice(2, 6);
          changed = true;
        }
      });
      if (changed) db.save();
      return m.items;
    }
    var menuById = (guildId, id) => menus(guildId).find((x) => x.id === id);
    function add(guildId, userId, amount, by, note, extra = {}) {
      const Q = q(guildId);
      Q.done[userId] = Math.max(0, Math.round(((Q.done[userId] || 0) + amount) * 100) / 100);
      if (!Q.weekStart) Q.weekStart = Date.now();
      if (extra.item) {
        if (!Q.sales[userId]) Q.sales[userId] = {};
        if (!Q.salesAmount[userId]) Q.salesAmount[userId] = {};
        Q.sales[userId][extra.item] = Math.max(0, (Q.sales[userId][extra.item] || 0) + extra.qty);
        Q.salesAmount[userId][extra.item] = Math.max(0, (Q.salesAmount[userId][extra.item] || 0) + amount);
      } else {
        Q.free[userId] = Math.max(0, (Q.free[userId] || 0) + amount);
      }
      if (!Q.history[userId]) Q.history[userId] = [];
      Q.history[userId].unshift({ amount, by, note: note || null, at: Date.now(), ...extra });
      Q.history[userId] = Q.history[userId].slice(0, 150);
      db.save();
      return Q.done[userId];
    }
    function undo(guildId, userId) {
      const Q = q(guildId);
      const list = Q.history[userId] || [];
      const undone = [];
      const first = list[0];
      if (!first) return undone;
      while (list.length && (undone.length === 0 || first.group && list[0].group === first.group)) {
        const h = list.shift();
        Q.done[userId] = Math.max(0, Math.round(((Q.done[userId] || 0) - h.amount) * 100) / 100);
        if (h.item && Q.sales[userId]) {
          Q.sales[userId][h.item] = Math.max(0, (Q.sales[userId][h.item] || 0) - h.qty);
          if (Q.salesAmount[userId]) Q.salesAmount[userId][h.item] = Math.max(0, (Q.salesAmount[userId][h.item] || 0) - h.amount);
        } else if (!h.item) Q.free[userId] = Math.max(0, (Q.free[userId] || 0) - h.amount);
        undone.push(h);
      }
      db.save();
      return undone;
    }
    function bar(done, goal, size = 12) {
      if (!goal) return "\u{1F7E6}".repeat(size);
      const filled = Math.min(size, Math.round(done / goal * size));
      return "\u{1F7E6}".repeat(filled) + "\u2B1B".repeat(size - filled);
    }
    var pct = (done, goal) => goal ? Math.round(done / goal * 100) : 100;
    function unit(guildId, n) {
      const u = q(guildId).unit || "$";
      return `${Number(n).toLocaleString("fr-BE", { maximumFractionDigits: 2 })} ${u}`;
    }
    function salesLines(guildId, userId) {
      const s = q(guildId).sales[userId] || {};
      return Object.entries(s).filter(([, n]) => n > 0).map(([id, n]) => {
        const it = menuById(guildId, id);
        return it ? `\u{1F37D}\uFE0F **${it.name}** \xD7 ${n}` : `\u{1F37D}\uFE0F *menu supprim\xE9* \xD7 ${n}`;
      });
    }
    function canManage(member) {
      const cfg = db.get(member.guild.id);
      if (member.permissions.has(PermissionFlagsBits.ManageGuild)) return true;
      const roles = [...cfg.quota.managerRoles, ...cfg.tickets.staffRoles, cfg.company.recruiterRole].filter(Boolean);
      return roles.some((r) => member.roles.cache.has(r));
    }
    var ranking = (guildId) => Object.entries(q(guildId).done).filter(([id]) => {
      try {
        return !require_grades().gradeOf(guildId, id)?.noRank;
      } catch {
        return true;
      }
    }).sort((a, b) => b[1] - a[1]);
    module2.exports = { goalOf, doneOf, add, undo, bar, pct, unit, canManage, ranking, q, menus, menuById, salesLines };
  }
});

// src/utils/dossier.js
var require_dossier = __commonJS({
  "src/utils/dossier.js"(exports2, module2) {
    var { ChannelType, PermissionFlagsBits: P, AttachmentBuilder, time } = require("discord.js");
    var db = require_db();
    var Q = require_quota();
    var { branded } = require_embed();
    var ID_FILE = "carte-identite.png";
    var slug = (s) => String(s || "dossier").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "dossier";
    function staffIds(guild) {
      const cfg = db.get(guild.id);
      return [...new Set([cfg.company.recruiterRole, ...cfg.tickets.staffRoles, ...cfg.quota.managerRoles].filter((r) => r && guild.roles.cache.has(r)))];
    }
    async function ensureCategory(guild) {
      const d = db.get(guild.id).dossiers;
      const existing = d.category && guild.channels.cache.get(d.category);
      if (existing) return existing;
      const found = guild.channels.cache.find((c) => c.type === ChannelType.GuildCategory && c.name === "\u{1F4C1} DOSSIERS EMPLOY\xC9S");
      const cat = found || await guild.channels.create({
        name: "\u{1F4C1} DOSSIERS EMPLOY\xC9S",
        type: ChannelType.GuildCategory,
        permissionOverwrites: [
          { id: guild.id, deny: [P.ViewChannel] },
          { id: guild.members.me.id, allow: [P.ViewChannel, P.SendMessages, P.ManageChannels, P.ManageMessages, P.AttachFiles, P.EmbedLinks] },
          ...staffIds(guild).map((id) => ({ id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles] }))
        ]
      });
      d.category = cat.id;
      db.save();
      return cat;
    }
    async function createDossier(guild, user, data) {
      const d = db.get(guild.id).dossiers;
      const cat = await ensureCategory(guild);
      const channel = await guild.channels.create({
        name: `\u{1F4C1}\u30FB${slug(data.nom || user.username)}`,
        type: ChannelType.GuildText,
        parent: cat.id,
        topic: `Dossier de ${data.nom || user.username} (${user.id})`,
        permissionOverwrites: [
          { id: guild.id, deny: [P.ViewChannel] },
          { id: guild.members.me.id, allow: [P.ViewChannel, P.SendMessages, P.ManageChannels, P.ManageMessages, P.AttachFiles, P.EmbedLinks, P.ReadMessageHistory] },
          { id: user.id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles] },
          ...staffIds(guild).map((id) => ({ id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles] }))
        ]
      });
      d.list[user.id] = { channelId: channel.id, ficheId: null, hasId: false, status: data.status || "candidat", nom: data.nom || null, infos: data.infos || null, dispo: data.dispo || null, createdAt: Date.now(), acceptedAt: data.status === "employe" ? Date.now() : null };
      if (data.nom) require_rh3().setNick(guild, user.id, data.nom).catch(() => {
      });
      db.save();
      await updateFiche(guild, user.id);
      return channel;
    }
    var STATUS = { candidat: "\u23F3 Candidature en cours", employe: "\u2705 Employ\xE9", refuse: "\u2716\uFE0F Refus\xE9", parti: "\u{1F6AA} A quitt\xE9 l'entreprise" };
    function ficheEmbed(guild, uid) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const d = cfg.dossiers.list[uid];
      const s = cfg.service;
      const ms = (s.totals[uid] || 0) + (s.active[uid] ? Date.now() - s.active[uid] : 0);
      const m = Math.floor(ms / 6e4);
      const lastPay = cfg.pay.history[uid]?.[0];
      const e = branded(guild, "Dossier employ\xE9").setTitle(`\u{1FAAA} ${d.nom || "Dossier"}`).addFields(
        { name: "\u{1F464} Discord", value: `<@${uid}>`, inline: true },
        { name: "\u{1F4CC} Statut", value: `${STATUS[d.status] ?? d.status}${d.acceptedAt ? `
depuis ${time(new Date(d.acceptedAt), "D")}` : ""}`, inline: true },
        { name: "\u{1F4DE} Infos RP", value: d.infos || "\u2014", inline: true }
      );
      if (d.status === "employe") {
        const done = Q.doneOf(gid, uid);
        const goal = Q.goalOf(gid, uid);
        e.addFields(
          { name: `\u{1F4B0} ${cfg.quota.name}`, value: `${Q.bar(done, goal, 10)}
**${Q.unit(gid, done)}** / ${Q.unit(gid, goal)} (${Q.pct(done, goal)} %)` },
          { name: "\u{1F37D}\uFE0F Ventes", value: Q.salesLines(gid, uid).join("\n").slice(0, 1024) || "*aucune cette semaine*", inline: true },
          { name: "\u{1F4C4} Derni\xE8re fiche de paie", value: lastPay ? `n\xB0${String(lastPay.number).padStart(4, "0")} \u2014 **${require_paie().money(gid, lastPay.total)}** ${lastPay.paid ? "\u2705" : "\u23F3"}` : "\u2014", inline: true }
        );
      }
      if (d.dispo || d.birth || d.idNumber) e.addFields(...[d.birth && { name: "\u{1F382} Date de naissance", value: d.birth, inline: true }, d.idNumber && { name: "\u{1F194} N\xB0 de carte", value: d.idNumber, inline: true }, d.dispo && { name: "\u{1F552} Disponibilit\xE9s", value: d.dispo, inline: true }].filter(Boolean));
      if (d.notes) e.addFields({ name: "\u{1F4DD} Notes", value: d.notes.slice(0, 1024) });
      if (d.status === "employe") e.addFields({ name: "\u{1F396}\uFE0F Grade", value: require_grades().gradeOf(gid, uid).name, inline: true });
      e.addFields({ name: "\u{1FAAA} Carte d'identit\xE9", value: d.hasId ? "\u2705 V\xE9rifi\xE9e \u2014 ci-dessous" : d.idPending ? "\u23F3 **Re\xE7ue**, en attente de validation par la direction." : `\u26A0\uFE0F **Pas encore fournie** \u2014 <@${uid}>, envoie une photo (capture) de ta carte d'identit\xE9 dans ce salon.` });
      if (d.hasId) e.setImage(`attachment://${ID_FILE}`);
      return e;
    }
    async function updateFiche(guild, uid, newIdBuffer = null) {
      const d = db.get(guild.id).dossiers.list[uid];
      if (!d) return;
      const channel = guild.channels.cache.get(d.channelId);
      if (!channel) return;
      if (newIdBuffer) d.hasId = true;
      let embed = ficheEmbed(guild, uid);
      let msg = d.ficheId ? await channel.messages.fetch(d.ficheId).catch(() => null) : null;
      if (msg && !newIdBuffer) {
        await msg.edit({ embeds: [embed] }).catch(() => {
        });
        return;
      }
      const files = newIdBuffer ? [new AttachmentBuilder(newIdBuffer, { name: ID_FILE })] : [];
      if (msg && newIdBuffer) {
        await msg.edit({ embeds: [embed], files, attachments: [] }).catch(() => {
        });
      } else {
        if (!newIdBuffer && d.hasId) {
          d.hasId = false;
          embed = ficheEmbed(guild, uid);
        }
        msg = await channel.send({ embeds: [embed], files }).catch(() => null);
        if (msg) {
          d.ficheId = msg.id;
          await msg.pin().catch(() => {
          });
        }
      }
      db.save();
    }
    function refresh(guild, ...uids) {
      for (const uid of uids) if (db.get(guild.id).dossiers.list[uid]) updateFiche(guild, uid).catch(() => {
      });
    }
    async function onMessage(message) {
      return void await require_grades().onIdPhoto(message);
      if (!message.guild || message.author.bot) return;
      const list = db.get(message.guild.id).dossiers.list;
      const uid = Object.keys(list).find((k) => list[k].channelId === message.channel.id);
      if (!uid || message.author.id !== uid) return;
      const img = message.attachments.find((a) => (a.contentType || "").startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(a.name || ""));
      if (!img) return;
      try {
        const res = await fetch(img.url);
        const buf = Buffer.from(await res.arrayBuffer());
        await updateFiche(message.guild, uid, buf);
        await message.delete().catch(() => {
        });
        await message.channel.send({ embeds: [branded(message.guild).setDescription(`\u2705 Carte d'identit\xE9 re\xE7ue, merci <@${uid}> ! Elle est maintenant sur ta fiche \xE9pingl\xE9e.`)] });
      } catch (e) {
        console.error("[dossier] photo", e.message);
      }
    }
    module2.exports = { createDossier, updateFiche, refresh, onMessage, ensureCategory, staffIds, STATUS };
  }
});

// src/commands/dossier.js
var require_dossier2 = __commonJS({
  "src/commands/dossier.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, branded } = require_embed();
    var D = require_dossier();
    var Q = require_quota();
    module2.exports = {
      prefix: "dos",
      handleComponent: (i) => require_grades().handleComponent(i),
      data: new SlashCommandBuilder().setName("dossier").setDescription("Dossiers employ\xE9s (salon priv\xE9, carte d'identit\xE9, fiches de paie)").addSubcommand((s) => s.setName("creer").setDescription("Cr\xE9er le dossier d'un employ\xE9 d\xE9j\xE0 en place").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true)).addStringOption((o) => o.setName("nom").setDescription("Pr\xE9nom Nom RP").setRequired(true).setMaxLength(60)).addStringOption((o) => o.setName("infos").setDescription("\xC2ge / t\xE9l\xE9phone RP").setMaxLength(80))).addSubcommand((s) => s.setName("voir").setDescription("Aller au dossier d'un employ\xE9").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true))).addSubcommand((s) => s.setName("depart").setDescription("D\xE9part / licenciement : retire le r\xF4le, garde le dossier pour le staff").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true)).addStringOption((o) => o.setName("raison").setDescription("Raison").setMaxLength(200))).addSubcommand((s) => s.setName("photo").setDescription("Redemander la carte d'identit\xE9 (efface la photo actuelle)").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true))).addSubcommand((s) => s.setName("liste").setDescription("Liste des dossiers")),
      async execute(i) {
        if (!Q.canManage(i.member)) return reply(i, err("R\xE9serv\xE9 aux responsables."));
        const cfg = db.get(i.guildId);
        const list = cfg.dossiers.list;
        const sub = i.options.getSubcommand();
        const u = i.options.getUser("membre");
        if (sub === "liste") {
          const rows = Object.entries(list).map(([uid, d2]) => `${D.STATUS[d2.status]?.split(" ")[0] ?? "\u2022"} **${d2.nom || "\u2014"}** <@${uid}> \u2192 <#${d2.channelId}>${d2.hasId ? "" : " \u26A0\uFE0F CI manquante"}`);
          return reply(i, branded(i.guild, "Dossiers").setTitle("\u{1F4C1} Dossiers employ\xE9s").setDescription(rows.join("\n").slice(0, 4e3) || "*Aucun dossier.*"));
        }
        const d = list[u.id];
        if (sub === "creer") {
          if (d && i.guild.channels.cache.has(d.channelId)) return reply(i, err(`${u} a d\xE9j\xE0 un dossier : <#${d.channelId}>`));
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          const channel = await D.createDossier(i.guild, u, { nom: i.options.getString("nom"), infos: i.options.getString("infos"), status: "employe" });
          const role = cfg.company.employeeRole;
          if (role) await (await i.guild.members.fetch(u.id).catch(() => null))?.roles.add(role).catch(() => {
          });
          await channel.send({
            content: `${u}`,
            embeds: [branded(i.guild, "Dossier").setDescription(`\u{1F4C1} Voici **ton dossier employ\xE9**.

\u{1F4F8} Envoie ici une **photo de ta carte d'identit\xE9 RP**.
\u{1F4C4} Tes fiches de paie arriveront ici chaque semaine, et ta fiche \xE9pingl\xE9e affiche ton quota.`)],
            allowedMentions: { users: [u.id] }
          });
          return reply(i, ok(`Dossier cr\xE9\xE9 : ${channel}`));
        }
        if (!d) return reply(i, err(`${u} n'a pas de dossier. Cr\xE9e-le avec \`/dossier creer\`.`));
        if (sub === "voir") return reply(i, branded(i.guild, "Dossiers").setDescription(`\u{1F4C1} Dossier de ${u} : <#${d.channelId}>`));
        if (sub === "photo") {
          d.hasId = false;
          db.save();
          const ch = i.guild.channels.cache.get(d.channelId);
          const msg = d.ficheId && ch ? await ch.messages.fetch(d.ficheId).catch(() => null) : null;
          if (msg) await msg.edit({ attachments: [] }).catch(() => {
          });
          await D.updateFiche(i.guild, u.id);
          if (ch) await ch.send({ content: `${u}`, embeds: [branded(i.guild).setDescription("\u{1F4F8} Merci de renvoyer une **photo de ta carte d'identit\xE9 RP** dans ce salon.")], allowedMentions: { users: [u.id] } });
          return reply(i, ok("Photo effac\xE9e, nouvelle demande envoy\xE9e dans le dossier."));
        }
        if (sub === "depart") {
          const raison = i.options.getString("raison");
          const fired = await require_grades().fire(i.guild, u.id, `Renvoi par ${i.user.username}`, { raison });
          d.status = "parti";
          d.leftAt = Date.now();
          d.leftReason = raison || null;
          db.save();
          const ch = i.guild.channels.cache.get(d.channelId);
          if (ch) {
            await ch.permissionOverwrites.delete(u.id).catch(() => {
            });
            await ch.setName(`\u{1F6AA}\u30FB${(d.nom || u.username).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`).catch(() => {
            });
            await ch.send({ embeds: [branded(i.guild, "Dossier").setDescription(`\u{1F6AA} ${u} a quitt\xE9 l'entreprise (par ${i.user}).${raison ? `
**Raison :** ${raison}` : ""}
Le dossier est conserv\xE9 pour le staff.`)] });
            await require_rh3().archiveDossier(i.guild, u.id);
          }
          await D.updateFiche(i.guild, u.id);
          return reply(i, ok(`${u} retir\xE9 de l'\xE9quipe : ${require_grades().fireTxt(fired)}\nDossier conserv\xE9 (visible par le staff uniquement).`));
        }
      }
    };
  }
});

// src/commands/entreprise.js
var require_entreprise = __commonJS({
  "src/commands/entreprise.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, branded, isUrl } = require_embed();
    var { bannerFor } = require_card();
    var ch = (id) => id ? `<#${id}>` : "*non d\xE9fini*";
    var rl = (id) => id ? `<@&${id}>` : "*non d\xE9fini*";
    module2.exports = {
      data: new SlashCommandBuilder().setName("entreprise").setDescription("Identit\xE9 et r\xE9glages de l'entreprise").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addSubcommand((s) => s.setName("identite").setDescription("Nom, slogan, logo, banni\xE8re de fond").addStringOption((o) => o.setName("nom").setDescription("Nom affich\xE9 partout (ex : Tartifella)").setMaxLength(40)).addStringOption((o) => o.setName("slogan").setDescription("Slogan affich\xE9 en bas des messages").setMaxLength(100)).addStringOption((o) => o.setName("logo").setDescription("Lien du logo (png/jpg) \u2014 \xAB aucun \xBB pour l'ic\xF4ne du serveur")).addStringOption((o) => o.setName("banniere").setDescription("Lien d'une image de fond pour TOUTES les banni\xE8res \u2014 \xAB aucun \xBB = d\xE9grad\xE9 bleu")).addStringOption((o) => o.setName("emoji").setDescription("Emoji de l'entreprise (ex : \u{1F9C0})")).addStringOption((o) => o.setName("theme").setDescription("Style des banni\xE8res g\xE9n\xE9r\xE9es").addChoices({ name: "\u{1F3D4}\uFE0F Montagne (chalet, tartiflette)", value: "montagne" }, { name: "\u{1F537} Simple (d\xE9grad\xE9 bleu)", value: "simple" }))).addSubcommand((s) => s.setName("roles").setDescription("R\xF4les de l'entreprise").addRoleOption((o) => o.setName("clients").setDescription("R\xF4le ping\xE9 pour les ouvertures / \xE9v\xE9nements")).addRoleOption((o) => o.setName("employes").setDescription("R\xF4le des employ\xE9s (donn\xE9 \xE0 l'embauche, requis pour la pointeuse)")).addRoleOption((o) => o.setName("recruteurs").setDescription("R\xF4le ping\xE9 pour chaque candidature"))).addSubcommand((s) => s.setName("salons").setDescription("Salons utilis\xE9s par l'entreprise").addChannelOption((o) => o.setName("candidatures").setDescription("O\xF9 arrivent les candidatures").addChannelTypes(ChannelType.GuildText)).addChannelOption((o) => o.setName("service").setDescription("Journal des prises / fins de service").addChannelTypes(ChannelType.GuildText)).addChannelOption((o) => o.setName("statut").setDescription("O\xF9 annoncer ouvert / ferm\xE9").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement))).addSubcommand((s) => s.setName("voir").setDescription("Voir la configuration de l'entreprise")).addSubcommand((s) => s.setName("apercu").setDescription("Voir une banni\xE8re d'exemple avec l'identit\xE9 actuelle").addStringOption((o) => o.setName("titre").setDescription("Texte de test").setMaxLength(60))),
      async execute(i) {
        const cfg = db.get(i.guildId);
        const b = cfg.brand;
        const c = cfg.company;
        const sub = i.options.getSubcommand();
        if (sub === "identite") {
          const nom = i.options.getString("nom");
          const slogan = i.options.getString("slogan");
          const logo = i.options.getString("logo");
          const banniere = i.options.getString("banniere");
          const emoji = i.options.getString("emoji");
          const theme = i.options.getString("theme");
          for (const u of [logo, banniere]) if (u && u.toLowerCase() !== "aucun" && !isUrl(u)) return reply(i, err(`Lien invalide : ${u}`));
          if (nom) b.name = nom;
          if (slogan) b.slogan = slogan.toLowerCase() === "aucun" ? "" : slogan;
          if (logo) b.logo = logo.toLowerCase() === "aucun" ? null : logo;
          if (banniere) b.banner = banniere.toLowerCase() === "aucun" ? null : banniere;
          if (emoji) b.emoji = emoji;
          if (theme) b.theme = theme;
          db.save();
          return reply(i, ok("Identit\xE9 mise \xE0 jour. Fais `/entreprise apercu` pour voir une banni\xE8re."));
        }
        if (sub === "roles") {
          for (const [opt, key] of [["clients", "clientRole"], ["employes", "employeeRole"], ["recruteurs", "recruiterRole"]]) {
            const r = i.options.getRole(opt);
            if (r) c[key] = r.id;
          }
          db.save();
          return reply(i, ok(`Clients : ${rl(c.clientRole)}
Employ\xE9s : ${rl(c.employeeRole)}
Recruteurs : ${rl(c.recruiterRole)}`));
        }
        if (sub === "salons") {
          for (const [opt, key] of [["candidatures", "applicationsChannel"], ["service", "serviceChannel"], ["statut", "statusChannel"]]) {
            const x = i.options.getChannel(opt);
            if (x) c[key] = x.id;
          }
          db.save();
          return reply(i, ok(`Candidatures : ${ch(c.applicationsChannel)}
Service : ${ch(c.serviceChannel)}
Statut : ${ch(c.statusChannel)}`));
        }
        if (sub === "voir") {
          const e = branded(i.guild, "Configuration").setTitle(`${b.emoji ?? ""} ${b.name}`.trim()).setDescription(b.slogan ? `*${b.slogan}*` : null).addFields(
            { name: "\u{1F5BC}\uFE0F Logo", value: b.logo ? `[lien](${b.logo})` : "Ic\xF4ne du serveur", inline: true },
            { name: "\u{1F3A8} Fond des banni\xE8res", value: b.banner ? `[image perso](${b.banner})` : b.theme === "simple" ? "D\xE9grad\xE9 bleu" : "Montagne / chalet / tartiflette", inline: true },
            { name: "\u{1F4BC} Recrutement", value: c.recruitmentOpen ? "\u{1F7E2} Ouvert" : "\u{1F534} Ferm\xE9", inline: true },
            { name: "\u{1F465} R\xF4les", value: `Clients : ${rl(c.clientRole)}
Employ\xE9s : ${rl(c.employeeRole)}
Recruteurs : ${rl(c.recruiterRole)}`, inline: true },
            { name: "\u{1F4C1} Salons", value: `Candidatures : ${ch(c.applicationsChannel)}
Service : ${ch(c.serviceChannel)}
Statut : ${ch(c.statusChannel)}`, inline: true },
            { name: "\u{1F37D}\uFE0F Carte", value: `${cfg.menu.items.length} produit(s)`, inline: true }
          );
          return reply(i, e);
        }
        if (sub === "apercu") {
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          const banner = await bannerFor(i.guild, { title: i.options.getString("titre") || `Bienvenue chez ${b.name}`, subtitle: b.slogan || "" });
          const e = branded(i.guild, "Aper\xE7u").setDescription("Voici le rendu des banni\xE8res g\xE9n\xE9r\xE9es automatiquement.");
          if (banner.url) e.setImage(banner.url);
          return i.editReply({ embeds: [e], files: banner.files });
        }
      }
    };
  }
});

// src/commands/logs.js
var require_logs2 = __commonJS({
  "src/commands/logs.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");
    var db = require_db();
    var { ok, reply } = require_embed();
    module2.exports = {
      data: new SlashCommandBuilder().setName("logs").setDescription("Salon des logs (arriv\xE9es, d\xE9parts, messages, mod\xE9ration, tickets)").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addSubcommand((s) => s.setName("salon").setDescription("D\xE9finir le salon des logs").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText).setRequired(true))).addSubcommand((s) => s.setName("desactiver").setDescription("D\xE9sactiver les logs")),
      async execute(i) {
        const cfg = db.get(i.guildId);
        if (i.options.getSubcommand() === "salon") {
          cfg.logs.channel = i.options.getChannel("salon").id;
          db.save();
          return reply(i, ok(`Les logs seront envoy\xE9s dans <#${cfg.logs.channel}>.`));
        }
        cfg.logs.channel = null;
        db.save();
        return reply(i, ok("Logs d\xE9sactiv\xE9s."));
      }
    };
  }
});

// src/commands/moderation.js
var require_moderation = __commonJS({
  "src/commands/moderation.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
    var { err, reply, base } = require_embed();
    var { log } = require_logs();
    var DURATIONS = [
      { name: "5 minutes", value: 5 },
      { name: "10 minutes", value: 10 },
      { name: "30 minutes", value: 30 },
      { name: "1 heure", value: 60 },
      { name: "6 heures", value: 360 },
      { name: "1 jour", value: 1440 },
      { name: "1 semaine", value: 10080 }
    ];
    module2.exports = {
      data: new SlashCommandBuilder().setName("mod").setDescription("Outils de mod\xE9ration").setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).addSubcommand((s) => s.setName("ban").setDescription("Bannir un membre").addUserOption((o) => o.setName("membre").setDescription("Membre").setRequired(true)).addStringOption((o) => o.setName("raison").setDescription("Raison"))).addSubcommand((s) => s.setName("unban").setDescription("D\xE9bannir (ID)").addStringOption((o) => o.setName("id").setDescription("ID de l'utilisateur").setRequired(true))).addSubcommand((s) => s.setName("kick").setDescription("Expulser un membre").addUserOption((o) => o.setName("membre").setDescription("Membre").setRequired(true)).addStringOption((o) => o.setName("raison").setDescription("Raison"))).addSubcommand((s) => s.setName("mute").setDescription("Rendre muet temporairement").addUserOption((o) => o.setName("membre").setDescription("Membre").setRequired(true)).addIntegerOption((o) => o.setName("duree").setDescription("Dur\xE9e").setRequired(true).addChoices(...DURATIONS)).addStringOption((o) => o.setName("raison").setDescription("Raison"))).addSubcommand((s) => s.setName("unmute").setDescription("Retirer le mute").addUserOption((o) => o.setName("membre").setDescription("Membre").setRequired(true))),
      async execute(i) {
        const sub = i.options.getSubcommand();
        const raison = i.options.getString("raison") || "Aucune raison";
        const need = { ban: "BanMembers", unban: "BanMembers", kick: "KickMembers" }[sub];
        if (need && !i.memberPermissions.has(PermissionFlagsBits[need])) return reply(i, err("Permission insuffisante."));
        if (sub === "unban") {
          const id = i.options.getString("id");
          await i.guild.members.unban(id).catch(() => null);
          await log(i.guild, base(i.guild).setDescription(`\u{1F513} <@${id}> d\xE9banni par ${i.user}.`));
          return i.reply({ embeds: [base(i.guild).setDescription(`\u{1F513} <@${id}> a \xE9t\xE9 d\xE9banni.`)] });
        }
        const member = i.options.getMember("membre");
        if (!member) return reply(i, err("Membre introuvable sur le serveur."));
        if (member.id === i.user.id) return reply(i, err("Tu ne peux pas faire \xE7a sur toi-m\xEAme."));
        if (i.member.roles.highest.position <= member.roles.highest.position && i.guild.ownerId !== i.user.id)
          return reply(i, err("Ce membre a un r\xF4le \xE9gal ou sup\xE9rieur au tien."));
        let text;
        if (sub === "ban") {
          if (!member.bannable) return reply(i, err("Je ne peux pas bannir ce membre."));
          await member.send({ embeds: [base(i.guild).setDescription(`Tu as \xE9t\xE9 banni de **${i.guild.name}**.
Raison : ${raison}`)] }).catch(() => {
          });
          await member.ban({ reason: raison });
          text = `\u{1F528} ${member.user.username} a \xE9t\xE9 banni.`;
        } else if (sub === "kick") {
          if (!member.kickable) return reply(i, err("Je ne peux pas expulser ce membre."));
          await member.send({ embeds: [base(i.guild).setDescription(`Tu as \xE9t\xE9 expuls\xE9 de **${i.guild.name}**.
Raison : ${raison}`)] }).catch(() => {
          });
          await member.kick(raison);
          text = `\u{1F462} ${member.user.username} a \xE9t\xE9 expuls\xE9.`;
        } else if (sub === "mute") {
          if (!member.moderatable) return reply(i, err("Je ne peux pas rendre ce membre muet."));
          const min = i.options.getInteger("duree");
          await member.timeout(min * 6e4, raison);
          text = `\u{1F507} ${member} est muet pour **${DURATIONS.find((d) => d.value === min).name}**.`;
        } else if (sub === "unmute") {
          await member.timeout(null);
          text = `\u{1F50A} ${member} peut de nouveau parler.`;
        }
        const e = base(i.guild).setDescription(text).addFields({ name: "Raison", value: raison, inline: true }, { name: "Par", value: `${i.user}`, inline: true });
        await log(i.guild, e);
        return i.reply({ embeds: [e] });
      }
    };
  }
});

// src/utils/paie.js
var require_paie = __commonJS({
  "src/utils/paie.js"(exports2, module2) {
    var { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
    var db = require_db();
    var Q = require_quota();
    var { branded } = require_embed();
    var money = (gid, n) => `${(Math.round(n * 100) / 100).toLocaleString("fr-BE", { maximumFractionDigits: 2 })} $`;
    var fmtH = (ms) => {
      const m = Math.floor(ms / 6e4);
      return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
    };
    var date = (ms) => new Date(ms).toLocaleDateString("fr-BE", { timeZone: "Europe/Brussels", day: "2-digit", month: "2-digit" });
    function compute(gid, uid) {
      return require_grades().compute(gid, uid);
    }
    function compute_old(gid, uid) {
      const cfg = db.get(gid);
      const P = cfg.pay;
      const q = cfg.quota;
      const lines = [];
      let total = 0;
      for (const [itemId, qty] of Object.entries(q.sales[uid] || {})) {
        if (!qty) continue;
        const it = Q.menuById(gid, itemId);
        const ca = q.salesAmount?.[uid]?.[itemId] ?? (it ? qty * it.price : 0);
        let pay;
        let how;
        if (it && it.pay != null && it.pay !== "") {
          pay = qty * Number(it.pay);
          how = `${money(gid, it.pay)} / pi\xE8ce`;
        } else {
          pay = ca * P.commission / 100;
          how = `${P.commission} % du CA`;
        }
        total += pay;
        lines.push({ label: `${it?.name ?? "Menu supprim\xE9"} \xD7 ${qty}`, ca, pay, how });
      }
      const free = q.free?.[uid] || 0;
      if (free > 0) {
        const pay = free * P.commission / 100;
        total += pay;
        lines.push({ label: "Ventes libres", ca: free, pay, how: `${P.commission} % du CA` });
      }
      const done = Q.doneOf(gid, uid);
      const goal = Q.goalOf(gid, uid);
      const reached = goal > 0 && done >= goal;
      if (reached && P.bonus > 0) {
        total += P.bonus;
        lines.push({ label: "\u{1F3AF} Prime objectif atteint", ca: null, pay: P.bonus, how: "prime" });
      }
      const s = cfg.service;
      const ms = (s.totals[uid] || 0) + (s.active[uid] ? Date.now() - s.active[uid] : 0);
      if (P.hourly > 0 && ms > 0) {
        const pay = ms / 36e5 * P.hourly;
        total += pay;
        lines.push({ label: `\u{1F552} Heures de service (${fmtH(ms)})`, ca: null, pay, how: `${money(gid, P.hourly)} / h` });
      }
      return { lines, total: Math.round(total * 100) / 100, done, goal, reached, ms, weekStart: q.weekStart || Date.now() };
    }
    function payslipEmbed(guild, uid, slip, { number, paidBy, paidAt, preview } = {}) {
      const gid = guild.id;
      const dossier = db.get(gid).dossiers.list[uid];
      const e = branded(guild, "Fiche de paie").setTitle(`\u{1F4C4} Fiche de paie${number ? ` n\xB0${String(number).padStart(4, "0")}` : " \u2014 aper\xE7u"}`).setDescription(
        `**Employ\xE9 :** <@${uid}>${dossier?.nom ? ` \u2014 ${dossier.nom}` : ""}
**P\xE9riode :** du ${date(slip.weekStart)} au ${date(Date.now())}
**Ventes r\xE9alis\xE9es :** ${Q.unit(gid, slip.done)} / ${Q.unit(gid, slip.goal)} ${slip.reached ? "\u2705" : `(${Q.pct(slip.done, slip.goal)} %)`}`
      ).addFields({
        name: "\u{1F9FE} D\xE9tail",
        value: slip.lines.map((l) => `\u2022 **${l.label}**${l.ca != null ? ` \u2014 CA ${money(gid, l.ca)}` : ""}
  \u21B3 ${l.how} \u2192 **${money(gid, l.pay)}**`).join("\n").slice(0, 1024) || "*Aucune vente ni heure cette semaine.*"
      }).addFields({ name: "\u{1F4B5} Total \xE0 payer", value: `**${money(gid, slip.total)}**` });
      if (preview) e.addFields({ name: "\u200B", value: "_Aper\xE7u en cours de semaine : la fiche d\xE9finitive est cr\xE9\xE9e \xE0 \xAB \u{1F504} Nouvelle semaine \xBB._" });
      else e.addFields({ name: "\u{1F4CC} Statut", value: paidBy ? `\u2705 Pay\xE9e par <@${paidBy}> <t:${Math.floor(paidAt / 1e3)}:f>` : "\u23F3 \xC0 payer" });
      return e;
    }
    var payButton = (uid, number, paid) => new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`paie:paid:${uid}:${number}`).setLabel(paid ? "Pay\xE9e" : "Marquer comme pay\xE9e").setEmoji(paid ? "\u2705" : "\u{1F4B8}").setStyle(paid ? ButtonStyle.Secondary : ButtonStyle.Primary).setDisabled(!!paid)
    );
    async function runPayroll(guild, by, opts) {
      return require_grades().runPayroll(guild, by, opts);
    }
    async function runPayroll_old(guild, by) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const P = cfg.pay;
      const ids = /* @__PURE__ */ new Set([...Object.keys(cfg.quota.done), ...Object.keys(cfg.service.totals), ...Object.keys(cfg.service.active)]);
      const results = [];
      for (const uid of ids) {
        const slip = compute(gid, uid);
        if (!slip.lines.length && slip.done <= 0) continue;
        P.counter += 1;
        const number = P.counter;
        const embed = payslipEmbed(guild, uid, slip, { number });
        const dossier = cfg.dossiers.list[uid];
        const chan = dossier && guild.channels.cache.get(dossier.channelId);
        let msg = null;
        if (chan) msg = await chan.send({ content: `<@${uid}> \u{1F4C4} ta fiche de paie de la semaine`, embeds: [embed], components: [payButton(uid, number, false)], allowedMentions: { users: [uid] } }).catch(() => null);
        if (!msg) {
          const u = await guild.client.users.fetch(uid).catch(() => null);
          await u?.send({ embeds: [embed] }).catch(() => {
          });
        }
        if (!P.history[uid]) P.history[uid] = [];
        P.history[uid].unshift({ number, week: slip.weekStart, total: slip.total, done: slip.done, paid: false, channelId: msg?.channelId ?? null, messageId: msg?.id ?? null, at: Date.now(), by });
        P.history[uid] = P.history[uid].slice(0, 30);
        results.push({ uid, number, total: slip.total, done: slip.done, posted: !!msg });
      }
      db.save();
      return results;
    }
    async function closeWeek(guild, by, opts = {}) {
      const reset = opts.reset !== false;
      const gid = guild.id;
      const cfg = db.get(gid);
      const q = cfg.quota;
      const slips = await runPayroll(guild, by, opts);
      const payTotal = slips.reduce((x, y) => x + y.total, 0);
      const ca = Object.values(q.done).reduce((x, y) => x + y, 0);
      const id = cfg.company.serviceChannel || cfg.logs.channel;
      const chan = id && guild.channels.cache.get(id);
      if (chan) {
        const rows = slips.map((x) => `\u2022 <@${x.uid}> \u2014 n\xB0${String(x.number).padStart(4, "0")} \u2192 **${money(gid, x.total)}** (${Q.unit(gid, x.done)})${x.posted ? "" : " \xB7 envoy\xE9e en MP"}`);
        await chan.send({
          embeds: [
            branded(guild, "Paie").setTitle(`\u{1F4CB} Fiches de paie envoy\xE9es${reset ? " \u2014 fin de semaine" : ""}`).setDescription(((rows.join("\n") || "*Aucun employ\xE9 actif.*") + `

\u{1F4B0} Ventes de l'\xE9quipe : **${Q.unit(gid, ca)}**
\u{1F4B5} Total \xE0 verser : **${money(gid, payTotal)}**
\u{1F464} Envoy\xE9es par <@${by}>`).slice(0, 4e3))
          ]
        }).catch(() => {
        });
      }
      if (reset) {
        Object.assign(q, { done: {}, sales: {}, salesAmount: {}, free: {}, history: {}, weekStart: Date.now() });
        cfg.service.totals = {};
        for (const k of Object.keys(cfg.service.active)) cfg.service.active[k] = Date.now();
        db.save();
      }
      require_dossier().refresh(guild, ...Object.keys(cfg.dossiers.list));
      return { slips, payTotal, ca, chan };
    }
    module2.exports = { compute, payslipEmbed, payButton, runPayroll, closeWeek, money };
  }
});

// src/commands/moi.js
var require_moi = __commonJS({
  "src/commands/moi.js"(exports2, module2) {
    var { SlashCommandBuilder, time } = require("discord.js");
    var db = require_db();
    var { reply, branded } = require_embed();
    var Q = require_quota();
    var Paie = require_paie();
    var fmt = (ms) => {
      const m = Math.floor(ms / 6e4);
      return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
    };
    function fiche(guild, member) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const s = cfg.service;
      const uid = member.id;
      const done = Q.doneOf(gid, uid);
      const goal = Q.goalOf(gid, uid);
      const left = Math.max(0, goal - done);
      const rank = Q.ranking(gid).findIndex(([id]) => id === uid);
      const cur = s.active[uid] ? Date.now() - s.active[uid] : 0;
      const hours = (s.totals[uid] || 0) + cur;
      const hist = (cfg.quota.history[uid] || []).slice(0, 5).map((h) => {
        const what = h.item ? `${h.qty} \xD7 ${Q.menuById(gid, h.item)?.name ?? "menu"}` : h.note || "montant libre";
        return `${h.amount >= 0 ? "\u2795" : "\u2796"} **${Q.unit(gid, Math.abs(h.amount))}** \u2014 ${what} ${time(new Date(h.at), "R")}`;
      });
      return branded(guild, "Ma fiche").setTitle(`\u{1F464} ${member.displayName}`).setThumbnail(member.displayAvatarURL({ size: 256 })).setDescription(
        `### \u{1F4B0} ${cfg.quota.name}
${Q.bar(done, goal)}
**${Q.unit(gid, done)}** / ${Q.unit(gid, goal)} \u2014 **${Q.pct(done, goal)} %**
` + (left > 0 ? `Encore **${Q.unit(gid, left)}** pour atteindre ton objectif \u{1F4AA}` : "\u{1F389} **Objectif atteint, bravo !**")
      ).addFields(
        { name: "\u{1F3C6} Classement", value: rank >= 0 ? `${["\u{1F947}", "\u{1F948}", "\u{1F949}"][rank] ?? ""} ${rank === 0 ? "1\u1D49\u02B3" : rank + 1 + "\u1D49"} / ${Q.ranking(gid).length}` : "\u2014", inline: true },
        { name: "\u{1F4B5} Paie estim\xE9e (semaine)", value: `**${Paie.money(gid, Paie.compute(gid, uid).total)}** \u2014 d\xE9tail : \`/paie\``, inline: true },
        { name: "\u{1F4C1} Mon dossier", value: cfg.dossiers.list[uid] ? `<#${cfg.dossiers.list[uid].channelId}>` : "\u2014", inline: true },
        { name: "\u{1F37D}\uFE0F Mes ventes", value: Q.salesLines(gid, uid).join("\n").slice(0, 1024) || "*Aucune vente pour le moment.*", inline: true },
        { name: "\u{1F9FE} Derni\xE8res entr\xE9es", value: hist.join("\n").slice(0, 1024) || "*Rien pour le moment.*", inline: true }
      );
    }
    module2.exports = {
      fiche,
      data: new SlashCommandBuilder().setName("moi").setDescription("Voir mon quota, mes heures et mon statut (visible par moi seul)"),
      async execute(i) {
        return reply(i, fiche(i.guild, i.member));
      }
    };
  }
});

// src/commands/ouverture.js
var require_ouverture = __commonJS({
  "src/commands/ouverture.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, branded, brand } = require_embed();
    var { bannerFor } = require_card();
    var STATES = {
      ouvert: { emoji: "\u{1F7E2}", title: "est ouvert !", text: "Nos \xE9quipes vous attendent, venez vous r\xE9galer !" },
      ferme: { emoji: "\u{1F534}", title: "est ferm\xE9", text: "Merci pour votre visite, \xE0 tr\xE8s vite !" },
      pause: { emoji: "\u{1F7E0}", title: "est en pause", text: "Petite pause, on revient dans quelques minutes." },
      livraison: { emoji: "\u{1F6F5}", title: "livre en ville", text: "Les livraisons sont ouvertes : commandez via un ticket !" },
      evenement: { emoji: "\u{1F389}", title: "organise un \xE9v\xE9nement", text: "Venez nombreux !" }
    };
    module2.exports = {
      data: new SlashCommandBuilder().setName("ouverture").setDescription("Annoncer l'ouverture / la fermeture de l'entreprise").setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages).addStringOption((o) => o.setName("statut").setDescription("Statut").setRequired(true).addChoices(
        { name: "\u{1F7E2} Ouvert", value: "ouvert" },
        { name: "\u{1F534} Ferm\xE9", value: "ferme" },
        { name: "\u{1F7E0} En pause", value: "pause" },
        { name: "\u{1F6F5} Livraisons", value: "livraison" },
        { name: "\u{1F389} \xC9v\xE9nement", value: "evenement" }
      )).addStringOption((o) => o.setName("message").setDescription("Texte personnalis\xE9 (\\n = retour \xE0 la ligne)").setMaxLength(1500)).addStringOption((o) => o.setName("lieu").setDescription("Adresse / lieu RP (ex : Vespucci Beach)").setMaxLength(100)).addStringOption((o) => o.setName("horaires").setDescription("Ex : jusqu'\xE0 23h").setMaxLength(100)).addBooleanOption((o) => o.setName("ping").setDescription("Mentionner le r\xF4le clients (oui par d\xE9faut)")).addChannelOption((o) => o.setName("salon").setDescription("Salon (sinon le salon statut configur\xE9)").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)),
      async execute(i) {
        const cfg = db.get(i.guildId);
        const c = cfg.company;
        const chan = i.options.getChannel("salon") || c.statusChannel && i.guild.channels.cache.get(c.statusChannel) || i.channel;
        if (!chan?.isTextBased()) return reply(i, err("Salon invalide."));
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        const st = STATES[i.options.getString("statut")];
        const b = brand(i.guild);
        const lieu = i.options.getString("lieu");
        const horaires = i.options.getString("horaires");
        const banner = await bannerFor(i.guild, {
          title: `${b.name} ${st.title}`,
          subtitle: [lieu, horaires].filter(Boolean).join(" \u2022 ") || st.text
        });
        const e = branded(i.guild, "Statut").setTitle(`${st.emoji} ${b.name} ${st.title}`).setDescription(i.options.getString("message")?.replaceAll("\\n", "\n") || st.text);
        if (lieu) e.addFields({ name: "\u{1F4CD} Lieu", value: lieu, inline: true });
        if (horaires) e.addFields({ name: "\u{1F552} Horaires", value: horaires, inline: true });
        e.addFields({ name: "\u{1F464} Annonc\xE9 par", value: `${i.user}`, inline: true });
        if (banner.url) e.setImage(banner.url);
        const ping = (i.options.getBoolean("ping") ?? true) && c.clientRole;
        const msg = await chan.send({
          content: ping ? `<@&${c.clientRole}>` : void 0,
          embeds: [e],
          files: banner.files,
          allowedMentions: { roles: ping ? [c.clientRole] : [] }
        });
        return reply(i, ok(`Statut publi\xE9 : ${msg.url}`));
      }
    };
    module2.exports.STATES = STATES;
  }
});

// src/commands/paie.js
var require_paie2 = __commonJS({
  "src/commands/paie.js"(exports2, module2) {
    var { SlashCommandBuilder, EmbedBuilder, time, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, MessageFlags, PermissionFlagsBits } = require("discord.js");
    var { bannerFor } = require_card();
    var db = require_db();
    var { ok, err, reply, branded } = require_embed();
    var { log } = require_logs();
    var Q = require_quota();
    var Paie = require_paie();
    var D = require_dossier();
    async function buildSendPanel(guild) {
      const banner = await bannerFor(guild, { title: "Fiches de paie", subtitle: "Envoi des paies de la semaine" });
      const e = branded(guild, "Paie").setTitle("\u{1F4C4} Fiches de paie").setDescription(
        "> \u{1F4E8} Clique sur le bouton pour **envoyer les fiches de paie de tous les employ\xE9s**\n> \u{1F440} Un **r\xE9capitulatif** (qui touche combien) s'affiche avant l'envoi\n> \u{1F4C1} Chaque fiche arrive dans le **dossier** de l'employ\xE9\n\n_R\xE9serv\xE9 aux responsables._"
      );
      if (banner.url) e.setImage(banner.url);
      return {
        embeds: [e],
        files: banner.files,
        components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("paie:sendall").setLabel("Envoyer toutes les fiches de paie").setEmoji("\u{1F4E8}").setStyle(ButtonStyle.Primary))]
      };
    }
    module2.exports = {
      prefix: "paie",
      buildSendPanel,
      data: new SlashCommandBuilder().setName("paie").setDescription("Fiches de paie (visible par toi seul)").addSubcommand((s) => s.setName("voir").setDescription("Ma paie de la semaine et mes fiches (visible par toi seul)").addUserOption((o) => o.setName("membre").setDescription("Voir celles d'un employ\xE9 (responsables)"))).addSubcommand((s) => s.setName("bouton").setDescription("Poster le bouton \xAB Envoyer toutes les fiches de paie \xBB dans un salon").addChannelOption((o) => o.setName("salon").setDescription("Salon (staff de pr\xE9f\xE9rence)").addChannelTypes(ChannelType.GuildText).setRequired(true))),
      async execute(i) {
        if (i.options.getSubcommand() === "bouton") {
          if (!i.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return reply(i, err("R\xE9serv\xE9 aux administrateurs."));
          const ch = i.options.getChannel("salon");
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          await ch.send(await buildSendPanel(i.guild));
          return reply(i, ok(`Bouton post\xE9 dans ${ch}.`));
        }
        const gid = i.guildId;
        let u = i.options.getUser("membre") || i.user;
        if (u.id !== i.user.id && !Q.canManage(i.member)) u = i.user;
        const hist = db.get(gid).pay.history[u.id] || [];
        const slip = Paie.compute(gid, u.id);
        const e = Paie.payslipEmbed(i.guild, u.id, slip, { preview: true }).setTitle(`\u{1F4C4} Paie de la semaine en cours \u2014 estimation`);
        const list = branded(i.guild, "Fiches de paie").setTitle("\u{1F5C2}\uFE0F Historique").setDescription(
          hist.slice(0, 12).map((h) => `\u2022 n\xB0${String(h.number).padStart(4, "0")} \u2014 ${time(new Date(h.at), "d")} \u2014 **${Paie.money(gid, h.total)}** ${h.paid ? "\u2705 pay\xE9e" : "\u23F3 \xE0 payer"}${h.messageId ? ` \u2014 [voir](https://discord.com/channels/${gid}/${h.channelId}/${h.messageId})` : ""}`).join("\n") || "*Aucune fiche de paie pour le moment.*"
        );
        return reply(i, e, { embeds: [e, list] });
      },
      async handleComponent(i) {
        const [, action, uid, number] = i.customId.split(":");
        if (action === "sendall") {
          if (!Q.canManage(i.member)) return reply(i, err("Seuls les responsables peuvent envoyer les fiches de paie."));
          const gid = i.guildId;
          const cfg = db.get(gid);
          const people = [.../* @__PURE__ */ new Set([...Object.keys(cfg.quota.done), ...Object.keys(cfg.service.totals), ...Object.keys(cfg.service.active)])].map((u) => [u, Paie.compute(gid, u)]).filter(([, sl]) => sl.lines.length || sl.done > 0);
          const total = people.reduce((x, [, sl]) => x + sl.total, 0);
          const e2 = branded(i.guild, "Paie").setTitle("\u{1F4C4} Envoyer les fiches de paie ?").setDescription(
            (people.map(([u, sl]) => `\u2022 <@${u}> \u2014 **${Paie.money(gid, sl.total)}** (${Q.unit(gid, sl.done)})`).join("\n") || "*Aucun employ\xE9 actif cette semaine.*") + `

\u{1F4B5} Total \xE0 verser : **${Paie.money(gid, total)}**

Chaque fiche est post\xE9e dans le **dossier** de l'employ\xE9 (ou en MP s'il n'en a pas).`
          );
          if (!people.length) return reply(i, e2);
          return reply(i, e2, {
            components: [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("paie:sendok:reset").setLabel("Envoyer + nouvelle semaine").setEmoji("\u{1F504}").setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId("paie:sendok:keep").setLabel("Envoyer sans remettre \xE0 z\xE9ro").setEmoji("\u{1F4C4}").setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId("paie:sendcancel").setLabel("Annuler").setStyle(ButtonStyle.Secondary)
              )
            ]
          });
        }
        if (action === "sendcancel") return i.update({ embeds: [branded(i.guild, "Paie").setDescription("Envoi annul\xE9.")], components: [] });
        if (action === "sendok") {
          if (!Q.canManage(i.member)) return reply(i, err("Seuls les responsables peuvent envoyer les fiches de paie."));
          const reset = uid === "reset";
          await i.update({ embeds: [branded(i.guild, "Paie").setDescription("\u23F3 Envoi des fiches de paie\u2026")], components: [] });
          const r = await Paie.closeWeek(i.guild, i.user.id, { reset });
          return i.editReply({
            embeds: [
              branded(i.guild, "Paie").setDescription(
                `\u2705 **${r.slips.length} fiche(s) de paie envoy\xE9e(s)** \u2014 total **${Paie.money(i.guildId, r.payTotal)}**${r.chan ? `
\u{1F4CB} R\xE9capitulatif post\xE9 dans ${r.chan}` : ""}${reset ? "\n\u{1F504} Quotas et heures remis \xE0 z\xE9ro : nouvelle semaine !" : "\n\u2139\uFE0F Quotas et heures conserv\xE9s."}`
              )
            ]
          });
        }
        if (action !== "paid") return;
        if (!Q.canManage(i.member)) return reply(i, err("Seuls les responsables peuvent marquer une paie comme vers\xE9e."));
        const P = db.get(i.guildId).pay;
        const h = (P.history[uid] || []).find((x) => String(x.number) === number);
        if (h) {
          h.paid = true;
          h.paidBy = i.user.id;
          h.paidAt = Date.now();
          db.save();
        }
        await i.deferUpdate().catch(() => {
        });
        await require_grades().paidView(i.message, h || { number, total: 0, paidAt: Date.now() }, uid, i.user.id);
        D.refresh(i.guild, uid);
        await log(i.guild, branded(i.guild, "Paie").setDescription(`\u{1F4B8} Fiche de paie n\xB0${String(number).padStart(4, "0")} de <@${uid}> marqu\xE9e pay\xE9e par ${i.user}${h ? ` (${Paie.money(i.guildId, h.total)})` : ""}.`));
      }
    };
  }
});

// src/commands/quota.js
var require_quota2 = __commonJS({
  "src/commands/quota.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      MessageFlags,
      time,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      UserSelectMenuBuilder,
      StringSelectMenuBuilder,
      ModalBuilder,
      TextInputBuilder,
      TextInputStyle
    } = require("discord.js");
    var db = require_db();
    var { err, reply, branded } = require_embed();
    var { log } = require_logs();
    var Q = require_quota();
    var Paie = require_paie();
    var D = require_dossier();
    var QTY = [1, 2, 5, 10];
    var line = (gid, uid) => {
      const d = Q.doneOf(gid, uid);
      const g = Q.goalOf(gid, uid);
      return `${Q.bar(d, g, 10)} **${Q.unit(gid, d)}** / ${Q.unit(gid, g)} (${Q.pct(d, g)} %)${d >= g ? " \u2705" : ""}`;
    };
    var num = (v) => {
      const s = String(v ?? "").replace(/\s/g, "").replace(",", ".").replace(/[^\d.-]/g, "");
      if (!s) return null;
      const n = Number(s);
      return Number.isFinite(n) ? n : null;
    };
    var input = (id, label, value, required = true, placeholder = "", style = TextInputStyle.Short) => {
      const t = new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setRequired(required);
      if (value !== void 0 && value !== null && value !== "") t.setValue(String(value));
      if (placeholder) t.setPlaceholder(placeholder);
      return new ActionRowBuilder().addComponents(t);
    };
    var btn = (id, label, style = ButtonStyle.Secondary, emoji) => {
      const b = new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style);
      if (emoji) b.setEmoji(emoji);
      return b;
    };
    function panel(guild, uid = null, itemId = null, notice = null) {
      const gid = guild.id;
      const quota = db.get(gid).quota;
      const items = Q.menus(gid);
      const e = branded(guild, "Quotas").setTitle(`\u{1F4B0} ${quota.name}`);
      const picker = new UserSelectMenuBuilder().setCustomId("quota:pick").setPlaceholder("\u{1F464} Choisis un employ\xE9\u2026").setMinValues(1).setMaxValues(1);
      if (uid) picker.setDefaultUsers(uid);
      const rows = [new ActionRowBuilder().addComponents(picker)];
      if (!uid) {
        e.setDescription(
          `**1.** Choisis l'employ\xE9
**2.** Clique sur **\u{1F9FE} Vente PNG** et tape le nombre vendu pour chaque menu
**3.** Chaque vente compte **1 par 1** dans le quota \u2014 le salaire est calcul\xE9 \xE0 la fiche de paie (selon le grade)

_Aussi : choisir un menu puis \xD71 / \xD72 / \xD75, ou **\u{1F4B5} Vente libre** (hors menu)._

Objectif par d\xE9faut : **${Q.unit(gid, quota.goal)}** \u2014 modifiable dans \u2699\uFE0F R\xE9glages, ou par employ\xE9 avec \u{1F3AF}.
` + (items.length ? `\u{1F37D}\uFE0F ${items.length} menu(s) avec prix \u2014 g\xE8re-les dans **\u{1F37D}\uFE0F Menus & prix**.` : "\u26A0\uFE0F **Aucun menu** : ajoute tes menus et leurs prix avec **\u{1F37D}\uFE0F Menus & prix**.")
        );
      } else {
        const it = itemId && Q.menuById(gid, itemId);
        const hist = (quota.history[uid] || []).slice(0, 5).map((h) => {
          const what = h.item ? `${h.qty} \xD7 ${Q.menuById(gid, h.item)?.name ?? "menu"}` : h.note || "montant libre";
          return `${h.amount >= 0 ? "\u2795" : "\u2796"} **${Q.unit(gid, Math.abs(h.amount))}** \u2014 ${what} ${time(new Date(h.at), "R")}`;
        });
        e.setDescription(`### <@${uid}>
${line(gid, uid)}${it ? `

\u{1F37D}\uFE0F Menu s\xE9lectionn\xE9 : **${it.name}** \u2014 ${Q.unit(gid, it.price)} / menu` : ""}`).addFields(
          { name: "\u{1F4C1} Dossier", value: db.get(gid).dossiers.list[uid] ? `<#${db.get(gid).dossiers.list[uid].channelId}>` : "*aucun* (`/dossier creer`)", inline: true },
          { name: "\u{1F4B5} Paie estim\xE9e", value: `**${Paie.money(gid, Paie.compute(gid, uid).total)}**`, inline: true },
          { name: "\u200B", value: "\u200B", inline: true },
          { name: "\u{1F9FE} Ventes", value: Q.salesLines(gid, uid).join("\n").slice(0, 1024) || "*aucune*", inline: true },
          { name: "\u{1F552} Derni\xE8res entr\xE9es", value: hist.join("\n").slice(0, 1024) || "*aucune*", inline: true }
        );
        if (items.length) {
          const sel = new StringSelectMenuBuilder().setCustomId(`quota:item:${uid}`).setPlaceholder("\u{1F37D}\uFE0F Choisis le menu vendu\u2026").addOptions(items.slice(0, 25).map((x) => ({ label: `${x.name}`.slice(0, 100), description: `${Q.unit(gid, x.price)} / menu`, value: x.id, default: x.id === itemId })));
          rows.push(new ActionRowBuilder().addComponents(sel));
        }
        if (it) {
          rows.push(
            new ActionRowBuilder().addComponents(
              ...QTY.map((n) => btn(`quota:sell:${uid}:${it.id}:${n}`, `\xD7${n}`, ButtonStyle.Primary)),
              btn(`quota:sellx:${uid}:${it.id}`, "Autre", ButtonStyle.Primary, "\u270F\uFE0F")
            )
          );
        }
        const act = [];
        if (items.length) act.push(btn(`quota:batch:${uid}:0`, items.length > 5 ? "Vente PNG (1-5)" : "Vente PNG", ButtonStyle.Primary, "\u{1F9FE}"));
        if (items.length > 5) act.push(btn(`quota:batch:${uid}:5`, items.length === 6 ? "Vente PNG (6)" : `Vente PNG (6-${Math.min(10, items.length)})`, ButtonStyle.Primary, "\u{1F9FE}"));
        act.push(
          btn(`quota:money:${uid}`, "Vente libre", ButtonStyle.Secondary, "\u{1F4B5}"),
          btn(`quota:undo:${uid}:${itemId || "-"}`, "Annuler la derni\xE8re", ButtonStyle.Secondary, "\u21A9\uFE0F"),
          btn(`quota:goal:${uid}:${itemId || "-"}`, "Objectif", ButtonStyle.Secondary, "\u{1F3AF}")
        );
        rows.push(new ActionRowBuilder().addComponents(...act.slice(0, 5)));
      }
      rows.push(
        new ActionRowBuilder().addComponents(
          btn("quota:rank", "Classement", ButtonStyle.Secondary, "\u{1F3C6}"),
          btn("quota:menus", "Menus & prix", ButtonStyle.Secondary, "\u{1F37D}\uFE0F"),
          btn("quota:settings", "R\xE9glages & paie", ButtonStyle.Secondary, "\u2699\uFE0F"),
          btn("quota:reset", "Nouvelle semaine", ButtonStyle.Secondary, "\u{1F504}"),
          ...uid ? [btn(`quota:slip:${uid}`, "Paie", ButtonStyle.Secondary, "\u{1F4C4}")] : []
        )
      );
      if (notice) e.addFields({ name: "\u200B", value: notice });
      return { embeds: [e], components: rows };
    }
    function menusView(guild, notice = null) {
      const gid = guild.id;
      const items = Q.menus(gid);
      const e = branded(guild, "Menus & prix").setTitle("\u{1F37D}\uFE0F Menus & prix").setDescription(
        (items.length ? items.map((x) => `\u2022 **${x.name}** \u2014 ${Q.unit(gid, x.price)}  \xB7  employ\xE9 : ${x.pay != null && x.pay !== "" ? `**${Q.unit(gid, x.pay)} / pi\xE8ce**` : `${db.get(gid).pay.commission} %`}`).join("\n") : "*Aucun menu pour le moment.*") + "\n\n\u2795 **Ajouter un menu**, ou choisis-en un dans la liste pour **modifier son prix** ou le supprimer.\n_Ces menus sont aussi ceux de `/carte publier`._"
      );
      if (notice) e.addFields({ name: "\u200B", value: notice });
      const rows = [];
      if (items.length)
        rows.push(
          new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId("quota:editmenu").setPlaceholder("\u270F\uFE0F Modifier un menu\u2026").addOptions(items.slice(0, 25).map((x) => ({ label: x.name.slice(0, 100), description: Q.unit(gid, x.price), value: x.id })))
          )
        );
      rows.push(new ActionRowBuilder().addComponents(btn("quota:addmenu", "Ajouter un menu", ButtonStyle.Primary, "\u2795"), btn("quota:back", "Retour", ButtonStyle.Secondary, "\u21A9\uFE0F")));
      return { embeds: [e], components: rows };
    }
    function rankView(guild) {
      const gid = guild.id;
      const quota = db.get(gid).quota;
      const rows = Q.ranking(gid).slice(0, 20).map(([uid], n) => `${["\u{1F947}", "\u{1F948}", "\u{1F949}"][n] ?? `**${n + 1}.**`} <@${uid}>
${line(gid, uid)}`);
      const total = Object.values(quota.done).reduce((a, b) => a + b, 0);
      return {
        embeds: [branded(guild, "Quotas").setTitle(`\u{1F3C6} ${quota.name}`).setDescription((rows.join("\n\n") || "*Aucun quota rempli pour le moment.*") + `

\u{1F4B0} **Total de l'\xE9quipe : ${Q.unit(gid, total)}**`)],
        components: [new ActionRowBuilder().addComponents(btn("quota:back", "Retour", ButtonStyle.Secondary, "\u21A9\uFE0F"))]
      };
    }
    async function record(i, uid, amount, note, extra = {}) {
      const gid = i.guildId;
      const before = Q.doneOf(gid, uid);
      const total = Q.add(gid, uid, amount, i.user.id, note, extra);
      const goal = Q.goalOf(gid, uid);
      const what = extra.item ? `${extra.qty} \xD7 ${Q.menuById(gid, extra.item)?.name}` : note || "montant libre";
      let notice = `\u2705 **${amount >= 0 ? "+" : "\u2212"}${Q.unit(gid, Math.abs(amount))}** pour <@${uid}> (${what})`;
      if (before < goal && total >= goal) notice += `
\u{1F389} <@${uid}> a **atteint son objectif** !`;
      await log(i.guild, branded(i.guild, "Quotas").setDescription(`\u{1F4B0} ${i.user} : ${amount >= 0 ? "+" : ""}${Q.unit(gid, amount)} pour <@${uid}> (${what}) \u2192 ${Q.unit(gid, total)} / ${Q.unit(gid, goal)}`));
      D.refresh(i.guild, uid);
      return notice;
    }
    module2.exports = {
      prefix: "quota",
      line,
      data: new SlashCommandBuilder().setName("quota").setDescription("Panneau des quotas : employ\xE9 \u2192 menu vendu \u2192 quantit\xE9 (montant calcul\xE9)").addUserOption((o) => o.setName("membre").setDescription("Ouvrir directement sur cet employ\xE9 (optionnel)")),
      async execute(i) {
        if (!Q.canManage(i.member)) return reply(i, require_moi().fiche(i.guild, i.member));
        const u = i.options.getUser("membre");
        return i.reply({ ...panel(i.guild, u && !u.bot ? u.id : null), flags: MessageFlags.Ephemeral });
      },
      async handleComponent(i) {
        if (!Q.canManage(i.member)) return reply(i, err("Seuls les responsables peuvent remplir les quotas."));
        const [, action, a, b, c] = i.customId.split(":");
        const gid = i.guildId;
        const quota = db.get(gid).quota;
        const menu = db.get(gid).menu;
        const show = (view) => i.isModalSubmit() && !i.isFromMessage() ? i.reply({ ...view, flags: MessageFlags.Ephemeral }) : i.update(view);
        const keep = (x) => x && x !== "-" ? x : null;
        if (action === "pick") {
          const member = await i.guild.members.fetch(i.values[0]).catch(() => null);
          if (member?.user.bot) return i.update(panel(i.guild, null, null, "\u26A0\uFE0F Choisis un employ\xE9, pas un bot."));
          return i.update(panel(i.guild, i.values[0]));
        }
        if (action === "item") return i.update(panel(i.guild, a, i.values[0]));
        if (action === "back") return i.update(panel(i.guild));
        if (action === "rank") return i.update(rankView(i.guild));
        if (action === "menus") return i.update(menusView(i.guild));
        if (action === "sell") {
          const it = Q.menuById(gid, b);
          if (!it) return i.update(panel(i.guild, a, null, "\u26A0\uFE0F Ce menu n'existe plus."));
          const qty = Number(c);
          return i.update(panel(i.guild, a, b, await record(i, a, qty, null, { item: it.id, qty })));
        }
        if (action === "sellx") {
          const it = Q.menuById(gid, b);
          return i.showModal(
            new ModalBuilder().setCustomId(`quota:sellxsave:${a}:${b}`).setTitle(`${it?.name ?? "Menu"}`.slice(0, 45)).addComponents(
              input("qty", "Nombre vendu", "", true, "Ex : 7")
            )
          );
        }
        if (action === "sellxsave") {
          const it = Q.menuById(gid, b);
          const qty = num(i.fields.getTextInputValue("qty"));
          if (!it) return show(panel(i.guild, a, null, "\u26A0\uFE0F Ce menu n'existe plus."));
          if (!qty || qty <= 0 || !Number.isInteger(qty)) return show(panel(i.guild, a, b, "\u26A0\uFE0F \xC9cris un nombre entier de menus, ex : 7"));
          return show(panel(i.guild, a, b, await record(i, a, qty, null, { item: it.id, qty })));
        }
        if (action === "batch") {
          const start = Number(b) || 0;
          const items = Q.menus(gid).slice(start, start + 5);
          if (!items.length) return i.update(panel(i.guild, a, null, "\u26A0\uFE0F Aucun menu : ajoute-les dans \u{1F37D}\uFE0F Menus & prix."));
          const m = new ModalBuilder().setCustomId(`quota:batchsave:${a}:${start}`).setTitle("Vente PNG \u2014 nombre vendu");
          for (const it of items) {
            m.addComponents(input(`q_${it.id}`, `${it.name}`.slice(0, 45), "", false, "Nombre vendu (vide = 0)"));
          }
          return i.showModal(m);
        }
        if (action === "batchsave") {
          const start = Number(b) || 0;
          const items = Q.menus(gid).slice(start, start + 5);
          const entries = [];
          for (const it of items) {
            let raw = "";
            try {
              raw = i.fields.getTextInputValue(`q_${it.id}`);
            } catch {
              continue;
            }
            if (!raw.trim()) continue;
            const qty = num(raw);
            if (qty === null || qty < 0 || !Number.isInteger(qty)) return show(panel(i.guild, a, null, `\u26A0\uFE0F \xAB ${raw} \xBB n'est pas un nombre de ventes valide pour **${it.name}**. Rien n'a \xE9t\xE9 enregistr\xE9.`));
            if (qty > 0) entries.push([it, qty]);
          }
          const lines = [];
          let total = 0;
          const before = Q.doneOf(gid, a);
          const group = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          for (const [it, qty] of entries) {
            const amount = qty;
            Q.add(gid, a, amount, i.user.id, null, { item: it.id, qty, group });
            total += amount;
            lines.push(`\u2022 **${qty}** \xD7 ${it.name}`);
          }
          if (!lines.length) return show(panel(i.guild, a, null, "\u26A0\uFE0F Aucune quantit\xE9 saisie."));
          const goal = Q.goalOf(gid, a);
          const after = Q.doneOf(gid, a);
          let notice = `\u2705 Ventes ajout\xE9es pour <@${a}> :
${lines.join("\n")}
**Total : +${Q.unit(gid, total)}**`;
          if (before < goal && after >= goal) notice += `
\u{1F389} <@${a}> a **atteint son objectif** !`;
          await log(i.guild, branded(i.guild, "Quotas").setDescription(`\u{1F4B0} ${i.user} pour <@${a}> :
${lines.join("\n")}
Total +${Q.unit(gid, total)} \u2192 ${Q.unit(gid, after)} / ${Q.unit(gid, goal)}`));
          D.refresh(i.guild, a);
          return show(panel(i.guild, a, null, notice.slice(0, 1024)));
        }
        if (action === "money") {
          return i.showModal(
            new ModalBuilder().setCustomId(`quota:moneysave:${a}`).setTitle("Vente libre").addComponents(
              input("count", "Nombre vendu", "1", true, "Ex : 4"),
              input("note", "Quoi ? (optionnel)", "", false, "Ex : buffet traiteur, pourboire\u2026")
            )
          );
        }
        if (action === "moneysave") {
          const count = num(i.fields.getTextInputValue("count"));
          if (!count || count <= 0 || !Number.isInteger(count)) return show(panel(i.guild, a, null, "\u26A0\uFE0F Nombre invalide, ex : 4"));
          const note = i.fields.getTextInputValue("note").trim() || "vente libre";
          const amount = count;
          const label = `${note}`;
          return show(panel(i.guild, a, null, await record(i, a, amount, label)));
        }
        if (action === "undo") {
          const undone = Q.undo(gid, a);
          D.refresh(i.guild, a);
          if (!undone.length) return i.update(panel(i.guild, a, keep(b), "\u26A0\uFE0F Rien \xE0 annuler."));
          const sum = undone.reduce((x, h) => x + h.amount, 0);
          const what = undone.map((h) => h.item ? `${h.qty} \xD7 ${Q.menuById(gid, h.item)?.name ?? "menu"}` : h.note || "montant").join(", ");
          await log(i.guild, branded(i.guild, "Quotas").setDescription(`\u21A9\uFE0F ${i.user} a annul\xE9 ${Q.unit(gid, sum)} pour <@${a}> (${what})`));
          return i.update(panel(i.guild, a, keep(b), `\u21A9\uFE0F Annul\xE9 : **${Q.unit(gid, sum)}** (${what})`.slice(0, 1024)));
        }
        if (action === "goal") {
          return i.showModal(
            new ModalBuilder().setCustomId(`quota:goalsave:${a}:${b}`).setTitle("Objectif de l'employ\xE9").addComponents(
              input("goal", `Objectif en ${quota.unit || "$"} (vide = par d\xE9faut)`, quota.goals[a] ?? "", false, `Par d\xE9faut : ${quota.goal}`)
            )
          );
        }
        if (action === "goalsave") {
          const raw = i.fields.getTextInputValue("goal").trim();
          if (!raw) delete quota.goals[a];
          else {
            const n = num(raw);
            if (n === null || n < 0) return show(panel(i.guild, a, keep(b), "\u26A0\uFE0F Objectif invalide."));
            quota.goals[a] = n;
          }
          db.save();
          return show(panel(i.guild, a, keep(b), `\u{1F3AF} Objectif de <@${a}> : **${Q.unit(gid, Q.goalOf(gid, a))}**`));
        }
        if (action === "addmenu" || action === "editmenu") {
          const it = action === "editmenu" ? Q.menuById(gid, i.values[0]) : null;
          const m = new ModalBuilder().setCustomId(it ? `quota:menusave:${it.id}` : "quota:menusave:new").setTitle(it ? `Modifier : ${it.name}`.slice(0, 45) : "Nouveau menu").addComponents(
            input("name", "Nom du menu", it?.name, true, "Ex : Menu Tartiflette"),
            input("price", `Prix (${quota.unit || "$"})`, it?.price, true, "Ex : 45"),
            input("cat", "Cat\xE9gorie (pour /carte)", it?.category ?? "\u{1F37D}\uFE0F Menus", false, "Ex : \u{1F37D}\uFE0F Plats, \u{1F964} Boissons"),
            input("pay", "Pay\xE9 \xE0 l'employ\xE9 par pi\xE8ce (vide = %)", it?.pay ?? "", false, `Ex : 10  (sinon ${db.get(gid).pay.commission} % du prix)`)
          );
          if (it) m.addComponents(input("del", "Supprimer ce menu ? (\xE9cris \xAB oui \xBB)", "", false, "Laisse vide pour garder"));
          return i.showModal(m);
        }
        if (action === "menusave") {
          let del = "";
          try {
            del = i.fields.getTextInputValue("del");
          } catch {
          }
          if (a !== "new" && del.trim().toLowerCase() === "oui") {
            const it = Q.menuById(gid, a);
            menu.items = menu.items.filter((x) => x.id !== a);
            db.save();
            return show(menusView(i.guild, `\u{1F5D1}\uFE0F **${it?.name ?? "Menu"}** supprim\xE9.`));
          }
          const name = i.fields.getTextInputValue("name").trim().slice(0, 60);
          const price = num(i.fields.getTextInputValue("price"));
          if (!name || price === null || price < 0) return show(menusView(i.guild, "\u26A0\uFE0F Nom ou prix invalide (ex : 45)."));
          const category = i.fields.getTextInputValue("cat").trim().slice(0, 40) || "\u{1F37D}\uFE0F Menus";
          let payRaw = "";
          try {
            payRaw = i.fields.getTextInputValue("pay").trim();
          } catch {
          }
          const pay = payRaw ? num(payRaw) : null;
          if (payRaw && (pay === null || pay < 0)) return show(menusView(i.guild, "\u26A0\uFE0F Montant \xAB par pi\xE8ce \xBB invalide (ex : 10)."));
          if (a === "new") {
            if (menu.items.length >= 25) return show(menusView(i.guild, "\u26A0\uFE0F Maximum 25 menus."));
            menu.items.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, price, category, pay, description: null });
          } else {
            const it = Q.menuById(gid, a);
            if (it) Object.assign(it, { name, price, category, pay });
          }
          db.save();
          return show(menusView(i.guild, `\u2705 **${name}** \u2014 ${Q.unit(gid, price)}${pay != null ? ` \xB7 employ\xE9 ${Q.unit(gid, pay)} / pi\xE8ce` : ""}`));
        }
        if (action === "settings") {
          const P = db.get(gid).pay;
          return i.showModal(
            new ModalBuilder().setCustomId("quota:settingssave").setTitle("R\xE9glages des quotas & de la paie").addComponents(
              input("name", "Titre", quota.name, true, "Ex : Chiffre de la semaine"),
              input("goal", `Objectif par d\xE9faut (${quota.unit || "unit\xE9s"})`.slice(0, 45), quota.goal, true, "Ex : 2500"),
              input("commission", "Commission employ\xE9 (% du CA)", P.commission, true, "Pour les menus sans montant par pi\xE8ce. Ex : 20"),
              input("bonus", "Prime si objectif atteint ($)", P.bonus, false, "Ex : 500  (0 = pas de prime)"),
              input("hourly", "Salaire par heure de service ($)", P.hourly, false, "Ex : 50  (0 = non pay\xE9 \xE0 l'heure)")
            )
          );
        }
        if (action === "settingssave") {
          const P = db.get(gid).pay;
          const goal = num(i.fields.getTextInputValue("goal"));
          const commission = num(i.fields.getTextInputValue("commission"));
          const bonus = num(i.fields.getTextInputValue("bonus")) ?? 0;
          const hourly = num(i.fields.getTextInputValue("hourly")) ?? 0;
          if (goal === null || goal < 0) return show(panel(i.guild, null, null, "\u26A0\uFE0F Objectif invalide."));
          if (commission === null || commission < 0 || commission > 100) return show(panel(i.guild, null, null, "\u26A0\uFE0F Commission invalide (entre 0 et 100)."));
          if (bonus < 0 || hourly < 0) return show(panel(i.guild, null, null, "\u26A0\uFE0F Prime / salaire horaire invalides."));
          quota.name = i.fields.getTextInputValue("name").trim().slice(0, 60) || quota.name;
          quota.goal = goal;
          Object.assign(P, { commission, bonus, hourly });
          db.save();
          return show(panel(i.guild, null, null, `\u2699\uFE0F Objectif **${Q.unit(gid, goal)}** \xB7 commission **${commission} %** \xB7 prime **${Q.unit(gid, bonus)}** \xB7 **${Q.unit(gid, hourly)}/h**`));
        }
        if (action === "slip") {
          const slip = Paie.compute(gid, a);
          return i.update({
            embeds: [Paie.payslipEmbed(i.guild, a, slip, { preview: true })],
            components: [new ActionRowBuilder().addComponents(btn(`quota:pickback:${a}`, "Retour", ButtonStyle.Secondary, "\u21A9\uFE0F"))]
          });
        }
        if (action === "pickback") return i.update(panel(i.guild, a));
        if (action === "reset") {
          if (!i.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return reply(i, err("R\xE9serv\xE9 aux administrateurs."));
          return i.update({
            embeds: [branded(i.guild, "Quotas").setDescription("\u{1F504} **Nouvelle semaine ?**\n\n1. Une **fiche de paie** est cr\xE9\xE9e pour chaque employ\xE9 et post\xE9e dans son dossier\n2. Le **bilan** est post\xE9 dans le journal de service\n3. Les **quotas** sont remis \xE0 z\xE9ro")],
            components: [new ActionRowBuilder().addComponents(btn("quota:resetok", "Oui, payer et remettre \xE0 z\xE9ro", ButtonStyle.Primary), btn("quota:back", "Annuler"))]
          });
        }
        if (action === "resetok") {
          if (!i.memberPermissions.has(PermissionFlagsBits.ManageGuild)) return reply(i, err("R\xE9serv\xE9 aux administrateurs."));
          const cfg = db.get(gid);
          await i.update({ embeds: [branded(i.guild, "Quotas").setDescription("\u23F3 Cr\xE9ation des fiches de paie\u2026")], components: [] });
          const slips = await Paie.runPayroll(i.guild, i.user.id);
          const payTotal = slips.reduce((x, y) => x + y.total, 0);
          const rows = Q.ranking(gid).map(([uid], n) => `**${n + 1}.** <@${uid}> \u2014 ${line(gid, uid)}`);
          const total = Object.values(quota.done).reduce((x, y) => x + y, 0);
          const bilan = branded(i.guild, "Quotas").setTitle(`\u{1F4CB} Bilan \u2014 ${quota.name}`).setDescription(((rows.join("\n") || "*vide*") + `

\u{1F4B0} **Chiffre total : ${Q.unit(gid, total)}**
\u{1F4C4} **Fiches de paie :** ${slips.length} \u2014 **${Paie.money(gid, payTotal)}** \xE0 verser
` + slips.map((x) => `\u2022 <@${x.uid}> n\xB0${String(x.number).padStart(4, "0")} \u2192 **${Q.unit(gid, x.total)}**${x.posted ? "" : " (envoy\xE9e en MP, pas de dossier)"}`).join("\n")).slice(0, 4e3));
          const id = cfg.company.serviceChannel || cfg.logs.channel;
          const chan = id && i.guild.channels.cache.get(id);
          if (chan) await chan.send({ embeds: [bilan] }).catch(() => {
          });
          quota.done = {};
          quota.sales = {};
          quota.salesAmount = {};
          quota.free = {};
          quota.history = {};
          quota.weekStart = Date.now();
          cfg.service.totals = {};
          for (const k of Object.keys(cfg.service.active)) cfg.service.active[k] = Date.now();
          db.save();
          D.refresh(i.guild, ...Object.keys(cfg.dossiers.list));
          return i.editReply(panel(i.guild, null, null, `\u2705 ${slips.length} fiche(s) de paie cr\xE9\xE9e(s) (**${Paie.money(gid, payTotal)}** au total), quotas et heures remis \xE0 z\xE9ro.${chan ? ` Bilan dans ${chan}.` : ""}`));
        }
      }
    };
  }
});

// src/commands/recrutement.js
var require_recrutement = __commonJS({
  "src/commands/recrutement.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      ChannelType,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      ModalBuilder,
      TextInputBuilder,
      TextInputStyle,
      MessageFlags,
      EmbedBuilder
    } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, branded, brand, isUrl } = require_embed();
    var { bannerFor } = require_card();
    var { log } = require_logs();
    var dossier = require_dossier();
    var field = (id, label, style, max, placeholder, required = true) => new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setMaxLength(max).setRequired(required).setPlaceholder(placeholder)
    );
    var canReview = (member, c) => member.permissions.has(PermissionFlagsBits.ManageGuild) || c.recruiterRole && member.roles.cache.has(c.recruiterRole);
    module2.exports = {
      prefix: "recrut",
      data: new SlashCommandBuilder().setName("recrutement").setDescription("Syst\xE8me de candidatures").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addSubcommand((s) => s.setName("panel").setDescription("Envoyer le panneau \xAB Postuler \xBB").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption((o) => o.setName("postes").setDescription("Postes recherch\xE9s (ex : Cuisinier, Livreur, Serveur)").setMaxLength(300)).addStringOption((o) => o.setName("description").setDescription("Texte du panneau (\\n = retour \xE0 la ligne)").setMaxLength(2e3)).addStringOption((o) => o.setName("image").setDescription("Ta propre banni\xE8re (sinon g\xE9n\xE9r\xE9e)"))).addSubcommand((s) => s.setName("statut").setDescription("Ouvrir / fermer les candidatures").addBooleanOption((o) => o.setName("ouvert").setDescription("Oui / Non").setRequired(true))),
      async execute(i) {
        const c = db.get(i.guildId).company;
        const sub = i.options.getSubcommand();
        if (sub === "statut") {
          c.recruitmentOpen = i.options.getBoolean("ouvert");
          db.save();
          return reply(i, ok(`Candidatures ${c.recruitmentOpen ? "**ouvertes** \u{1F7E2}" : "**ferm\xE9es** \u{1F534}"}.`));
        }
        const image = i.options.getString("image");
        if (image && !isUrl(image)) return reply(i, err("Lien d'image invalide."));
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        await i.options.getChannel("salon").send(
          await buildRecruitPanel(i.guild, {
            postes: i.options.getString("postes"),
            description: i.options.getString("description"),
            image
          })
        );
        return reply(i, ok("Panneau de recrutement envoy\xE9."));
      },
      async handleComponent(i) {
        const [, action, userId] = i.customId.split(":");
        const c = db.get(i.guildId).company;
        if (action === "apply") {
          if (!c.recruitmentOpen) return reply(i, err("Les candidatures sont ferm\xE9es pour le moment. Reviens plus tard !"));
          if (c.employeeRole && i.member.roles.cache.has(c.employeeRole)) return reply(i, err("Tu fais d\xE9j\xE0 partie de l'\xE9quipe \u{1F609}"));
          const existing = db.get(i.guildId).dossiers.list[i.user.id];
          if (existing && i.guild.channels.cache.has(existing.channelId) && existing.status !== "refuse")
            return reply(i, err(`Tu as d\xE9j\xE0 un dossier ouvert : <#${existing.channelId}>`));
          return i.showModal(
            new ModalBuilder().setCustomId("recrut:form").setTitle(`Candidature \u2014 ${brand(i.guild).name}`.slice(0, 45)).addComponents(
              field("nom", "Pr\xE9nom et nom RP", TextInputStyle.Short, 60, "Ex : Marco Fontana"),
              field("infos", "\xC2ge RP / num\xE9ro de t\xE9l\xE9phone RP", TextInputStyle.Short, 80, "Ex : 27 ans \u2014 555-0123"),
              field("dispo", "Disponibilit\xE9s", TextInputStyle.Short, 150, "Ex : soirs en semaine + week-end"),
              field("exp", "Exp\xE9rience (RP ou autre)", TextInputStyle.Paragraph, 800, "Anciens jobs, entreprises, comp\xE9tences\u2026"),
              field("motiv", "Pourquoi nous rejoindre ?", TextInputStyle.Paragraph, 1200, "Tes motivations\u2026")
            )
          );
        }
        if (action === "form") {
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          const v = (id) => i.fields.getTextInputValue(id);
          const old = db.get(i.guildId).dossiers.list[i.user.id];
          if (old) {
            const ch = i.guild.channels.cache.get(old.channelId);
            if (ch) await ch.delete("Nouvelle candidature").catch(() => {
            });
            delete db.get(i.guildId).dossiers.list[i.user.id];
          }
          const channel = await dossier.createDossier(i.guild, i.user, { nom: v("nom"), infos: v("infos"), dispo: v("dispo"), status: "candidat" });
          const e = branded(i.guild, "Candidature").setTitle(`\u{1F4DD} Candidature \u2014 ${v("nom")}`).setThumbnail(i.user.displayAvatarURL({ size: 256 })).addFields(
            { name: "\u{1F464} Discord", value: `${i.user} (${i.user.username})`, inline: true },
            { name: "\u{1FAAA} Infos RP", value: v("infos"), inline: true },
            { name: "\u{1F552} Disponibilit\xE9s", value: v("dispo") },
            { name: "\u{1F9F0} Exp\xE9rience", value: v("exp") },
            { name: "\u{1F4AC} Motivation", value: v("motiv") },
            { name: "\u{1F4CC} Statut", value: "\u23F3 En attente" }
          );
          await channel.send({
            content: `${i.user}${c.recruiterRole ? ` \u2022 <@&${c.recruiterRole}>` : ""}`,
            embeds: [
              branded(i.guild, "Dossier").setDescription(
                `\u{1F44B} Bienvenue ${i.user} ! Voici **ton dossier personnel**.

\u{1F4F8} **\xC9tape obligatoire :** envoie ici une **photo (capture) de ta carte d'identit\xE9 RP**. Elle sera ajout\xE9e \xE0 ta fiche.

Si tu es embauch\xE9, c'est ici que tu recevras **tes fiches de paie** et que tu pourras suivre **ton quota**.`
              ),
              e
            ],
            components: [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId(`recrut:accept:${i.user.id}`).setLabel("Accepter").setEmoji("\u2705").setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId(`recrut:refuse:${i.user.id}`).setLabel("Refuser").setEmoji("\u2716\uFE0F").setStyle(ButtonStyle.Secondary)
              )
            ],
            allowedMentions: { users: [i.user.id], roles: c.recruiterRole ? [c.recruiterRole] : [] }
          });
          const notif = c.applicationsChannel && i.guild.channels.cache.get(c.applicationsChannel);
          if (notif)
            await notif.send({
              content: c.recruiterRole ? `<@&${c.recruiterRole}>` : void 0,
              embeds: [branded(i.guild, "Recrutement").setDescription(`\u{1F4DD} Nouvelle candidature de ${i.user} \u2014 **${v("nom")}**
\u27A1\uFE0F Dossier : ${channel}`)],
              allowedMentions: { roles: c.recruiterRole ? [c.recruiterRole] : [] }
            }).then((m) => setTimeout(() => m.delete().catch(() => {
            }), 3e3)).catch(() => {
            });
          return reply(i, ok(`Ta candidature est envoy\xE9e ! Va dans ton dossier ${channel} et **envoie une photo de ta carte d'identit\xE9**.`));
        }
        if (action === "accept" || action === "refuse") {
          if (!canReview(i.member, c)) return reply(i, err("Seuls les recruteurs peuvent traiter les candidatures."));
          if (action === "refuse") {
            return i.showModal(
              new ModalBuilder().setCustomId(`recrut:refusemodal:${userId}`).setTitle("Refuser la candidature").addComponents(
                field("raison", "Raison (envoy\xE9e au candidat)", TextInputStyle.Paragraph, 500, "Optionnel", false)
              )
            );
          }
          return decide(i, userId, true, null);
        }
        if (action === "refusemodal") return decide(i, userId, false, i.fields.getTextInputValue("raison"));
      }
    };
    async function buildRecruitPanel(guild, { postes, description, image } = {}) {
      const b = brand(guild);
      const banner = await bannerFor(guild, { title: "On recrute !", subtitle: postes ? `Postes : ${postes}` : `Rejoins l'\xE9quipe ${b.name}`, custom: image });
      const e = branded(guild, "Recrutement").setTitle(`\u{1F4BC} Rejoins l'\xE9quipe ${b.name}`).setDescription(
        description?.replaceAll("\\n", "\n") || `Tu es motiv\xE9, s\xE9rieux et disponible ? **${b.name}** cherche de nouveaux talents !

> \u{1F4DD} Clique sur **Postuler** et remplis le formulaire
> \u23F3 Notre \xE9quipe \xE9tudie chaque candidature
> \u{1F4C1} Un **dossier priv\xE9** est cr\xE9\xE9 pour toi : tu y envoies ta carte d'identit\xE9
> \u{1F4EC} La r\xE9ponse arrive dans ton dossier`
      );
      if (postes) e.addFields({ name: "\u{1F4CB} Postes recherch\xE9s", value: postes.split(",").map((p) => `\u2022 ${p.trim()}`).join("\n") });
      if (banner.url) e.setImage(banner.url);
      return {
        embeds: [e],
        files: banner.files,
        components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("recrut:apply").setLabel("Postuler").setEmoji("\u{1F4DD}").setStyle(ButtonStyle.Primary))]
      };
    }
    async function decide(i, userId, accepted, reason) {
      const cfg = db.get(i.guildId);
      const c = cfg.company;
      const b = brand(i.guild);
      const member = await i.guild.members.fetch(userId).catch(() => null);
      const d = cfg.dossiers.list[userId];
      if (accepted && d && !d.hasId)
        return reply(i, err(`<@${userId}> n'a pas encore envoy\xE9 sa **carte d'identit\xE9** dans son dossier. Attends la photo avant d'accepter.`));
      const hired = accepted && member ? await require_grades().hire(i.guild, userId, member) : null;
      const e = EmbedBuilder.from(i.message.embeds.find((x) => x.fields?.some((f) => f.name === "\u{1F4CC} Statut")) ?? i.message.embeds.at(-1));
      const fields = (e.data.fields || []).filter((f) => f.name !== "\u{1F4CC} Statut");
      fields.push({ name: "\u{1F4CC} Statut", value: `${accepted ? "\u2705 Accept\xE9e" : "\u2716\uFE0F Refus\xE9e"} par ${i.user}${reason ? `
Raison : ${reason}` : ""}` });
      e.setFields(fields);
      const embeds = i.message.embeds.map((x) => x.fields?.some((f) => f.name === "\u{1F4CC} Statut") ? e : EmbedBuilder.from(x));
      await i.message.edit({ embeds, components: [] }).catch(() => {
      });
      const channel = d && i.guild.channels.cache.get(d.channelId);
      if (accepted) {
        if (d) {
          d.status = "employe";
          d.acceptedAt = Date.now();
          db.save();
          await dossier.updateFiche(i.guild, userId);
        }
        if (channel) {
          await channel.setName(`\u{1F468}\u200D\u{1F373}\u30FB${(d.nom || member?.user.username || "employe").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`).catch(() => {
          });
          await channel.send({
            content: `<@${userId}>`,
            embeds: [
              branded(i.guild, "Recrutement").setDescription(
                `\u{1F389} **Bienvenue dans l'\xE9quipe ${b.name} !**

Ce salon reste ouvert : c'est **ton dossier**.
> \u{1F4C4} Tes **fiches de paie** arriveront ici chaque semaine
> \u{1F4CA} Ta **fiche \xE9pingl\xE9e** affiche ton quota en direct (ou tape \`/moi\`)
> \u{1F552} Pense \xE0 **prendre ton service** \xE0 chaque shift`
              )
            ],
            allowedMentions: { users: [userId] }
          });
        }
      } else {
        if (d) {
          d.status = "refuse";
          db.save();
        }
        if (channel) {
          await channel.send({ embeds: [branded(i.guild, "Recrutement").setDescription(`\u2716\uFE0F Candidature refus\xE9e.${reason ? `
**Raison :** ${reason}` : ""}

Ce dossier sera supprim\xE9 dans 1 minute.`)] });
          setTimeout(() => {
            channel.delete("Candidature refus\xE9e").catch(() => {
            });
            delete db.get(i.guildId).dossiers.list[userId];
            db.save();
          }, 6e4);
        }
      }
      const dm = branded(i.guild, "Recrutement").setDescription(
        accepted ? `\u{1F389} F\xE9licitations ! Ta candidature chez **${b.name}** a \xE9t\xE9 **accept\xE9e**.${channel ? ` Ton dossier : ${channel}` : ""}` : `Ta candidature chez **${b.name}** n'a pas \xE9t\xE9 retenue cette fois-ci.${reason ? `

**Raison :** ${reason}` : ""}

Merci pour ton int\xE9r\xEAt, tu pourras retenter ta chance plus tard.`
      );
      if (member) await member.send({ embeds: [dm] }).catch(() => {
      });
      await log(i.guild, branded(i.guild, "Recrutement").setDescription(`${accepted ? "\u2705" : "\u2716\uFE0F"} Candidature de <@${userId}> ${accepted ? "accept\xE9e" : "refus\xE9e"} par ${i.user}.`));
      return reply(i, ok(`Candidature ${accepted ? "accept\xE9e" : "refus\xE9e"}.${hired?.added.length ? ` R\xF4les donn\xE9s : ${hired.added.map((r) => `<@&${r.id}>`).join(" ")}.` : ""}${hired?.failed.length ? `\n⚠️ Impossible de donner ${hired.failed.map((r) => r.name).join(", ")} (r\xF4le plus haut que celui du bot).` : ""}${accepted && !hired?.added.length && !hired?.failed.length ? "\n⚠️ Aucun r\xF4le trouv\xE9 : cr\xE9e les r\xF4les \xAB Tartifella \xBB et \xAB Stagiaire \xBB ou choisis-les sur le site." : ""}`));
    }
    module2.exports.buildRecruitPanel = buildRecruitPanel;
  }
});

// src/commands/rolemenu.js
var require_rolemenu = __commonJS({
  "src/commands/rolemenu.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      ChannelType,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      MessageFlags
    } = require("discord.js");
    var { ok, err, reply, branded, isUrl } = require_embed();
    var { bannerFor } = require_card();
    var MAX = 10;
    var builder = new SlashCommandBuilder().setName("rolemenu").setDescription("Cr\xE9er un menu de r\xF4les \xE0 boutons (les membres choisissent leurs r\xF4les)").setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles).addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption((o) => o.setName("titre").setDescription("Titre").setRequired(true).setMaxLength(256)).addRoleOption((o) => o.setName("role1").setDescription("R\xF4le 1").setRequired(true));
    for (let n = 2; n <= MAX; n++) builder.addRoleOption((o) => o.setName(`role${n}`).setDescription(`R\xF4le ${n}`));
    builder.addStringOption((o) => o.setName("description").setDescription("Texte (\\n = retour \xE0 la ligne)").setMaxLength(2e3)).addStringOption((o) => o.setName("image").setDescription("Lien d'une banni\xE8re"));
    module2.exports = {
      prefix: "rm",
      data: builder,
      async execute(i) {
        const roles = [];
        for (let n = 1; n <= MAX; n++) {
          const r = i.options.getRole(`role${n}`);
          if (r && !roles.some((x) => x.id === r.id)) roles.push(r);
        }
        const top = i.guild.members.me.roles.highest.position;
        const bad = roles.filter((r) => r.managed || r.position >= top || r.id === i.guild.id);
        if (bad.length) return reply(i, err(`Le bot ne peut pas donner : ${bad.join(", ")}. Place le r\xF4le du bot au-dessus.`));
        const image = i.options.getString("image");
        if (image && !isUrl(image)) return reply(i, err("Lien d'image invalide."));
        const desc = (i.options.getString("description")?.replaceAll("\\n", "\n") || "Clique sur un bouton pour **obtenir** ou **retirer** le r\xF4le.") + "\n\n" + roles.map((r) => `\u{1F539} ${r}`).join("\n");
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        const titre = i.options.getString("titre");
        const e = branded(i.guild, "R\xF4les").setTitle(titre).setDescription(desc);
        const banner = await bannerFor(i.guild, { title: titre, subtitle: "Clique sur les boutons pour choisir tes r\xF4les", custom: image });
        if (banner.url) e.setImage(banner.url);
        const rows = [];
        for (let k = 0; k < roles.length; k += 5) {
          rows.push(
            new ActionRowBuilder().addComponents(
              roles.slice(k, k + 5).map((r) => new ButtonBuilder().setCustomId(`rm:${r.id}`).setLabel(r.name.slice(0, 80)).setStyle(ButtonStyle.Primary))
            )
          );
        }
        await i.options.getChannel("salon").send({ embeds: [e], files: banner.files, components: rows });
        return reply(i, ok("Menu de r\xF4les envoy\xE9."));
      },
      async handleComponent(i) {
        const roleId = i.customId.split(":")[1];
        const role = i.guild.roles.cache.get(roleId);
        if (!role) return reply(i, err("Ce r\xF4le n'existe plus."));
        try {
          if (i.member.roles.cache.has(roleId)) {
            await i.member.roles.remove(roleId, "Menu de r\xF4les");
            return i.reply({ embeds: [branded(i.guild).setDescription(`\u2796 R\xF4le ${role} retir\xE9.`)], flags: MessageFlags.Ephemeral });
          }
          await i.member.roles.add(roleId, "Menu de r\xF4les");
          return i.reply({ embeds: [branded(i.guild).setDescription(`\u2795 R\xF4le ${role} ajout\xE9 !`)], flags: MessageFlags.Ephemeral });
        } catch {
          return reply(i, err("Je n'ai pas la permission de g\xE9rer ce r\xF4le."));
        }
      }
    };
  }
});

// src/commands/service.js
var require_service = __commonJS({
  "src/commands/service.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits,
      ChannelType,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      MessageFlags,
      time
    } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, branded, brand } = require_embed();
    var { bannerFor } = require_card();
    var fmt = (ms) => {
      const m = Math.floor(ms / 6e4);
      return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
    };
    function isEmployee(member, c) {
      if (member.permissions.has(PermissionFlagsBits.ManageGuild)) return true;
      return !c.employeeRole || member.roles.cache.has(c.employeeRole);
    }
    async function journal(guild, embed) {
      if (db.get(guild.id).company.serviceLog === false) return;
      const id = db.get(guild.id).company.serviceChannel;
      const chan = id && guild.channels.cache.get(id);
      if (chan) await chan.send({ embeds: [embed] }).catch(() => {
      });
    }
    function startService(guild, userId) {
      const s = db.get(guild.id).service;
      if (s.active[userId]) return false;
      s.active[userId] = Date.now();
      db.save();
      return true;
    }
    function stopService(guild, userId) {
      const s = db.get(guild.id).service;
      const start = s.active[userId];
      if (!start) return null;
      const dur = Date.now() - start;
      s.totals[userId] = (s.totals[userId] || 0) + dur;
      delete s.active[userId];
      db.save();
      return { start, dur, total: s.totals[userId] };
    }
    async function buildServicePanel(guild) {
      const banner = await bannerFor(guild, { title: "Pointeuse", subtitle: "Prise et fin de service des employ\xE9s" });
      const e = branded(guild, "Service").setTitle("\u{1F552} Pointeuse").setDescription(`Employ\xE9s de **${brand(guild).name}** : pointez votre arriv\xE9e et votre d\xE9part ici.

> \u{1F7E2} **Prendre son service** au d\xE9but du shift
> \u{1F534} **Fin de service** avant de partir
> \u{1F4CA} **Ma fiche** : ton quota et tes heures

_Les r\xE9ponses ne sont visibles que par toi._`);
      if (banner.url) e.setImage(banner.url);
      return {
        embeds: [e],
        files: banner.files,
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId("service:start").setLabel("Prendre son service").setEmoji("\u{1F7E2}").setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId("service:stop").setLabel("Fin de service").setEmoji("\u{1F534}").setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId("service:me").setLabel("Ma fiche").setEmoji("\u{1F4CA}").setStyle(ButtonStyle.Secondary)
          )
        ]
      };
    }
    module2.exports = {
      prefix: "service",
      data: new SlashCommandBuilder().setName("service").setDescription("Pointeuse des employ\xE9s").addSubcommand((s) => s.setName("panel").setDescription("Envoyer la pointeuse (boutons prise / fin de service)").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText).setRequired(true))).addSubcommand((s) => s.setName("prendre").setDescription("Prendre mon service (message visible par moi seul)")).addSubcommand((s) => s.setName("fin").setDescription("Terminer mon service (message visible par moi seul)")).addSubcommand((s) => s.setName("en-service").setDescription("Qui est en service en ce moment ?")).addSubcommand((s) => s.setName("classement").setDescription("Heures cumul\xE9es de chaque employ\xE9")).addSubcommand((s) => s.setName("forcer-fin").setDescription("Terminer le service d'un employ\xE9 (oubli)").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true))).addSubcommand((s) => s.setName("reset").setDescription("Remettre les heures \xE0 z\xE9ro (nouvelle semaine)")),
      async execute(i) {
        const cfg = db.get(i.guildId);
        const s = cfg.service;
        const sub = i.options.getSubcommand();
        const admin = i.memberPermissions.has(PermissionFlagsBits.ManageGuild);
        if (sub === "panel") {
          if (!admin) return reply(i, err("R\xE9serv\xE9 aux responsables."));
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          await i.options.getChannel("salon").send(await buildServicePanel(i.guild));
          return reply(i, ok("Pointeuse envoy\xE9e."));
        }
        if (sub === "prendre") return doStart(i);
        if (sub === "fin") return doStop(i);
        if (sub === "en-service") {
          const list = Object.entries(s.active).map(([id, start]) => `\u{1F7E2} <@${id}> \u2014 depuis ${time(new Date(start), "R")}`);
          return reply(i, branded(i.guild, "Service").setTitle("\u{1F468}\u200D\u{1F373} En service").setDescription(list.join("\n") || "*Personne n'est en service.*"));
        }
        if (sub === "classement") {
          const now = Date.now();
          const ids = /* @__PURE__ */ new Set([...Object.keys(s.totals), ...Object.keys(s.active)]);
          const rows = [...ids].map((id) => [id, (s.totals[id] || 0) + (s.active[id] ? now - s.active[id] : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([id, ms], n) => `${["\u{1F947}", "\u{1F948}", "\u{1F949}"][n] ?? `**${n + 1}.**`} <@${id}> \u2014 **${fmt(ms)}**${s.active[id] ? " \u{1F7E2}" : ""}`);
          return reply(i, branded(i.guild, "Service").setTitle("\u{1F4CA} Heures de service").setDescription(rows.join("\n") || "*Aucune heure enregistr\xE9e.*"));
        }
        if (!admin) return reply(i, err("R\xE9serv\xE9 aux responsables."));
        if (sub === "forcer-fin") {
          const u = i.options.getUser("membre");
          const r = stopService(i.guild, u.id);
          if (!r) return reply(i, err(`${u} n'est pas en service.`));
          await journal(i.guild, branded(i.guild, "Service").setDescription(`\u{1F534} Fin de service de ${u} forc\xE9e par ${i.user} \u2014 **${fmt(r.dur)}**`));
          return reply(i, ok(`Service de ${u} termin\xE9 (${fmt(r.dur)}).`));
        }
        if (sub === "reset") {
          const now = Date.now();
          const rows = Object.entries(s.totals).sort((a, b) => b[1] - a[1]).map(([id, ms]) => `<@${id}> \u2014 ${fmt(ms)}`);
          await journal(i.guild, branded(i.guild, "Service").setTitle("\u{1F4CA} Bilan avant remise \xE0 z\xE9ro").setDescription(rows.join("\n") || "*vide*"));
          s.totals = {};
          for (const id of Object.keys(s.active)) s.active[id] = now;
          db.save();
          return reply(i, ok("Heures remises \xE0 z\xE9ro (le bilan a \xE9t\xE9 post\xE9 dans le journal de service)."));
        }
      },
      async handleComponent(i) {
        const action = i.customId.split(":")[1];
        if (action === "me") return reply(i, require_moi().fiche(i.guild, i.member));
        if (action === "start") return doStart(i);
        if (action === "stop") return doStop(i);
      }
    };
    var privateButtons = (inService) => new ActionRowBuilder().addComponents(
      inService ? new ButtonBuilder().setCustomId("service:stop").setLabel("Fin de service").setEmoji("\u{1F534}").setStyle(ButtonStyle.Secondary) : new ButtonBuilder().setCustomId("service:start").setLabel("Reprendre le service").setEmoji("\u{1F7E2}").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("service:me").setLabel("Ma fiche").setEmoji("\u{1F4CA}").setStyle(ButtonStyle.Secondary)
    );
    async function doStart(i) {
      const c = db.get(i.guildId).company;
      if (!isEmployee(i.member, c)) return reply(i, err("R\xE9serv\xE9 aux employ\xE9s."));
      if (!startService(i.guild, i.user.id)) return reply(i, err("Tu es d\xE9j\xE0 en service."), { components: [privateButtons(true)] });
      const Q = require_quota();
      const d = Q.doneOf(i.guildId, i.user.id);
      const g = Q.goalOf(i.guildId, i.user.id);
      const e = branded(i.guild, "Service").setTitle("\u{1F7E2} Service commenc\xE9").setDescription(`Bon service ${i.member.displayName} ! \u{1F4AA}
D\xE9but : ${time(/* @__PURE__ */ new Date(), "t")}

**${db.get(i.guildId).quota.name}**
${Q.bar(d, g, 10)} ${Q.unit(i.guildId, d)} / ${Q.unit(i.guildId, g)}`).setFooter({ text: "Message visible par toi seul" });
      await journal(i.guild, branded(i.guild, "Service").setDescription(`\u{1F7E2} ${i.user} a **pris son service**.`).setThumbnail(i.user.displayAvatarURL()));
      return reply(i, e, { components: [privateButtons(true)] });
    }
    async function doStop(i) {
      const r = stopService(i.guild, i.user.id);
      if (!r) return reply(i, err("Tu n'es pas en service."), { components: [privateButtons(false)] });
      await journal(
        i.guild,
        branded(i.guild, "Service").setDescription(`\u{1F534} ${i.user} a **termin\xE9 son service**.`).addFields({ name: "Dur\xE9e", value: fmt(r.dur), inline: true }, { name: "Total", value: fmt(r.total), inline: true }).setThumbnail(i.user.displayAvatarURL())
      );
      const e = branded(i.guild, "Service").setTitle("\u{1F534} Fin de service").setDescription(`Merci pour ton travail ! \u{1F64F}
Dur\xE9e : **${fmt(r.dur)}**
Total de la semaine : **${fmt(r.total)}**`).setFooter({ text: "Message visible par toi seul" });
      return reply(i, e, { components: [privateButtons(false)] });
    }
    module2.exports.buildServicePanel = buildServicePanel;
  }
});

// src/utils/tickets.js
var require_tickets = __commonJS({
  "src/utils/tickets.js"(exports2, module2) {
    var {
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      ChannelType,
      PermissionFlagsBits: P,
      AttachmentBuilder,
      StringSelectMenuBuilder,
      StringSelectMenuOptionBuilder,
      parseEmoji
    } = require("discord.js");
    var db = require_db();
    var { base, branded, isUrl } = require_embed();
    var { bannerFor } = require_card();
    var { log } = require_logs();
    var USER_PERMS = [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles, P.EmbedLinks];
    var STAFF_PERMS = [...USER_PERMS, P.ManageMessages];
    function emojiObj(str) {
      if (!str) return void 0;
      const e = parseEmoji(str);
      if (!e) return void 0;
      if (e.id) return { id: e.id, name: e.name, animated: e.animated };
      return new RegExp("\\p{Extended_Pictographic}", "u").test(str) ? { name: str } : void 0;
    }
    function isStaff(member, cfg, ticket) {
      if (member.permissions.has(P.ManageChannels)) return true;
      if (cfg.staffRoles.some((r) => member.roles.cache.has(r))) return true;
      const cat = ticket && cfg.categories.find((c) => c.id === ticket.categoryId);
      return !!(cat?.roleId && member.roles.cache.has(cat.roleId));
    }
    async function buildPanel(guild, { title, description, image }) {
      const cfg = db.get(guild.id).tickets;
      const banner = await bannerFor(guild, {
        title: title || "Centre d'assistance",
        subtitle: "Commandes, livraisons, questions : on s'occupe de tout",
        custom: isUrl(image) ? image : null
      });
      const e = branded(guild, "Support").setTitle(title || "\u{1F3AB} Centre d'assistance").setDescription(
        description || "Une commande, une livraison, un partenariat ou une question ?\nChoisis le bon type de demande dans le menu ci-dessous : un salon priv\xE9 s'ouvre et **l'\xE9quipe concern\xE9e est directement pr\xE9venue**."
      );
      if (cfg.categories.length) {
        e.addFields(
          cfg.categories.map((c) => ({
            name: `${c.emoji ? c.emoji + " " : ""}${c.name}`,
            value: c.description ? `> ${c.description}` : "\u200B",
            inline: true
          }))
        );
      }
      if (banner.url) e.setImage(banner.url);
      const menu = new StringSelectMenuBuilder().setCustomId("ticket:open").setPlaceholder("\u{1F4E9} Choisis le type de ta demande\u2026").addOptions(
        cfg.categories.slice(0, 25).map((c) => {
          const o = new StringSelectMenuOptionBuilder().setLabel(c.name.slice(0, 100)).setValue(c.id);
          if (c.description) o.setDescription(c.description.slice(0, 100));
          const em = emojiObj(c.emoji);
          if (em) o.setEmoji(em);
          return o;
        })
      );
      return { embeds: [e], files: banner.files, components: [new ActionRowBuilder().addComponents(menu)] };
    }
    var ticketButtons = (claimed) => new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("ticket:claim").setLabel(claimed ? "Pris en charge" : "Prendre en charge").setEmoji("\u{1F64B}").setStyle(ButtonStyle.Primary).setDisabled(!!claimed),
      new ButtonBuilder().setCustomId("ticket:close").setLabel("Fermer").setEmoji("\u{1F512}").setStyle(ButtonStyle.Secondary)
    );
    async function createTicket(interaction, cat, reason, rpName = null) {
      const { guild, user } = interaction;
      const cfg = db.get(guild.id).tickets;
      const existing = Object.entries(cfg.open).find(([cid, t]) => t.userId === user.id && guild.channels.cache.has(cid));
      if (existing) return { error: `Tu as d\xE9j\xE0 un ticket ouvert : <#${existing[0]}>` };
      cfg.counter += 1;
      const number = cfg.counter;
      const slug = cat.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20) || "ticket";
      const staffIds = [...new Set([...cfg.staffRoles, cat.roleId].filter((r) => r && guild.roles.cache.has(r)))];
      const parent = cat.parentId && guild.channels.cache.get(cat.parentId)?.type === ChannelType.GuildCategory ? cat.parentId : null;
      const channel = await guild.channels.create({
        name: rpName ? `\u{1F4DD}\u30FB${rpName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "candidature"}` : `${slug}-${String(number).padStart(4, "0")}`,
        type: ChannelType.GuildText,
        parent,
        topic: `Ticket #${number} \u2022 ${cat.name} \u2022 ouvert par ${user.username} (${user.id})`,
        permissionOverwrites: [
          { id: guild.id, deny: [P.ViewChannel] },
          { id: user.id, allow: USER_PERMS },
          { id: guild.members.me.id, allow: [...STAFF_PERMS, P.ManageChannels] },
          ...staffIds.map((id) => ({ id, allow: STAFF_PERMS }))
        ]
      });
      cfg.open[channel.id] = { userId: user.id, categoryId: cat.id, category: cat.name, number, claimedBy: null, openedAt: Date.now(), rpName: rpName || null };
      if (rpName) require_rh3().setNick(guild, user.id, rpName).catch(() => {
      });
      db.save();
      const e = branded(guild, "Ticket").setTitle(`${cat.emoji ? cat.emoji + " " : "\u{1F3AB} "}Ticket #${number} \u2014 ${cat.name}`).setDescription(`Merci ${user}, ta demande a bien \xE9t\xE9 re\xE7ue.
Un membre de l'\xE9quipe va te r\xE9pondre rapidement. Ajoute ici tous les d\xE9tails utiles (captures, liens\u2026).`).addFields(...rpName ? [{ name: "\u{1FAAA} Nom RP", value: rpName.slice(0, 100) }] : [], { name: "\u{1F4DD} Demande", value: reason.slice(0, 1024) }).setThumbnail(user.displayAvatarURL({ size: 256 }));
      await channel.send({
        content: `${user}${cat.roleId ? ` \u2022 <@&${cat.roleId}>` : ""}`,
        embeds: [e],
        components: [ticketButtons(false)],
        allowedMentions: { users: [user.id], roles: cat.roleId ? [cat.roleId] : [] }
      });
      await log(guild, base(guild).setTitle("\u{1F3AB} Ticket ouvert").setDescription(`${channel} ouvert par ${user}`).addFields({ name: "Cat\xE9gorie", value: cat.name, inline: true }, { name: "R\xF4le pr\xE9venu", value: cat.roleId ? `<@&${cat.roleId}>` : "Aucun", inline: true }));
      return { channel };
    }
    async function buildTranscript(channel) {
      let all = [];
      let before;
      for (let n = 0; n < 10; n++) {
        const batch = await channel.messages.fetch({ limit: 100, before }).catch(() => null);
        if (!batch || batch.size === 0) break;
        all = all.concat([...batch.values()]);
        before = batch.last().id;
        if (batch.size < 100) break;
      }
      all.reverse();
      const lines = all.map((m) => {
        const d = m.createdAt.toLocaleString("fr-BE", { timeZone: "Europe/Brussels" });
        let txt = m.content || "";
        for (const em of m.embeds) txt += `${txt ? " " : ""}[embed] ${em.title ?? ""} ${em.description ?? ""}`.trim();
        for (const a of m.attachments.values()) txt += ` [fichier] ${a.url}`;
        return `[${d}] ${m.author?.username ?? "inconnu"} : ${txt}`;
      });
      return `Transcript de #${channel.name}
G\xE9n\xE9r\xE9 le ${(/* @__PURE__ */ new Date()).toLocaleString("fr-BE", { timeZone: "Europe/Brussels" })}
${"=".repeat(50)}

${lines.join("\n")}
`;
    }
    async function closeTicket(channel, closer) {
      const guild = channel.guild;
      const cfg = db.get(guild.id).tickets;
      const t = cfg.open[channel.id];
      if (!t) return false;
      await channel.send({ embeds: [base(guild).setDescription(`\u{1F512} Ticket ferm\xE9 par ${closer}. Suppression du salon dans 5 secondes\u2026`)] });
      const text = await buildTranscript(channel);
      const duration = Math.round((Date.now() - t.openedAt) / 6e4);
      const summary = base(guild).setTitle(`\u{1F3AB} Ticket #${t.number} ferm\xE9`).addFields(
        { name: "Cat\xE9gorie", value: t.category, inline: true },
        { name: "Ouvert par", value: `<@${t.userId}>`, inline: true },
        { name: "Ferm\xE9 par", value: `${closer}`, inline: true },
        { name: "Pris en charge", value: t.claimedBy ? `<@${t.claimedBy}>` : "Personne", inline: true },
        { name: "Dur\xE9e", value: duration >= 60 ? `${Math.floor(duration / 60)} h ${duration % 60} min` : `${duration} min`, inline: true }
      );
      const file = () => new AttachmentBuilder(Buffer.from(text, "utf8"), { name: `${channel.name}.txt` });
      const tChan = cfg.transcripts && guild.channels.cache.get(cfg.transcripts);
      if (tChan) await tChan.send({ embeds: [summary], files: [file()] }).catch(() => {
      });
      else await log(guild, summary, [file()]);
      const owner = await guild.client.users.fetch(t.userId).catch(() => null);
      if (owner) await owner.send({ embeds: [base(guild).setDescription(`Ton ticket **#${t.number}** (${t.category}) sur **${guild.name}** a \xE9t\xE9 ferm\xE9. Voici la copie de la conversation.`)], files: [file()] }).catch(() => {
      });
      delete cfg.open[channel.id];
      db.save();
      setTimeout(() => channel.delete("Ticket ferm\xE9").catch(() => {
      }), 5e3);
      return true;
    }
    module2.exports = { buildPanel, createTicket, closeTicket, ticketButtons, isStaff, emojiObj, USER_PERMS };
  }
});

// src/commands/setup.js
var require_setup = __commonJS({
  "src/commands/setup.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      PermissionFlagsBits: P,
      ChannelType,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      StringSelectMenuBuilder,
      ChannelSelectMenuBuilder,
      RoleSelectMenuBuilder,
      MessageFlags
    } = require("discord.js");
    var db = require_db();
    var { branded, brand, err } = require_embed();
    var { buildPanel } = require_tickets();
    var CHANNELS = {
      welcome: { label: "\u{1F44B} Bienvenue", desc: "Arriv\xE9es des nouveaux membres", get: (c) => c.welcome.channel, set: (c, v) => {
        c.welcome.channel = v;
        if (v) c.welcome.enabled = true;
      } },
      goodbye: { label: "\u{1F6AA} D\xE9parts", desc: "Membres qui quittent le serveur", get: (c) => c.goodbye.channel, set: (c, v) => {
        c.goodbye.channel = v;
        if (v) c.goodbye.enabled = true;
      } },
      status: { label: "\u{1F7E2} Ouverture / fermeture", desc: "O\xF9 /ouverture publie", get: (c) => c.company.statusChannel, set: (c, v) => c.company.statusChannel = v },
      logs: { label: "\u{1F4DC} Logs", desc: "Messages supprim\xE9s, sanctions\u2026", get: (c) => c.logs.channel, set: (c, v) => c.logs.channel = v },
      applications: { label: "\u{1F4DD} Candidatures", desc: "R\xE9ception des candidatures (priv\xE9)", get: (c) => c.company.applicationsChannel, set: (c, v) => c.company.applicationsChannel = v },
      service: { label: "\u{1F4D2} Journal de service", desc: "Prises / fins de service", get: (c) => c.company.serviceChannel, set: (c, v) => c.company.serviceChannel = v },
      transcripts: { label: "\u{1F5C2}\uFE0F Archives tickets", desc: "Copies des tickets ferm\xE9s (priv\xE9)", get: (c) => c.tickets.transcripts, set: (c, v) => c.tickets.transcripts = v },
      laundry: { label: "\u{1F9FA} Blanchiment", desc: "D\xE9p\xF4ts et r\xE9cup\xE9rations (priv\xE9)", get: (c) => c.laundry.channel, set: (c, v) => c.laundry.channel = v }
    };
    var ROLES = {
      clients: { label: "\u{1F9C0} Clients", desc: "Ping\xE9 aux ouvertures", multi: false, get: (c) => [c.company.clientRole].filter(Boolean), set: (c, v) => c.company.clientRole = v[0] ?? null },
      employees: { label: "\u{1F468}\u200D\u{1F373} Employ\xE9s", desc: "Donn\xE9 \xE0 l'embauche, acc\xE8s pointeuse", multi: false, get: (c) => [c.company.employeeRole].filter(Boolean), set: (c, v) => c.company.employeeRole = v[0] ?? null },
      recruiters: { label: "\u{1F4BC} Recruteurs", desc: "Ping\xE9 \xE0 chaque candidature", multi: false, get: (c) => [c.company.recruiterRole].filter(Boolean), set: (c, v) => c.company.recruiterRole = v[0] ?? null },
      staff: { label: "\u{1F6E1}\uFE0F Staff tickets", desc: "Voit tous les tickets", multi: true, get: (c) => c.tickets.staffRoles, set: (c, v) => c.tickets.staffRoles = v },
      managers: { label: "\u{1F4CA} G\xE9rants (quotas)", desc: "Peuvent remplir les quotas avec /quota", multi: true, get: (c) => c.quota.managerRoles, set: (c, v) => c.quota.managerRoles = v },
      autorole: { label: "\u{1F3AD} R\xF4le \xE0 l'arriv\xE9e", desc: "Donn\xE9 automatiquement aux nouveaux", multi: true, get: (c) => c.autoroles, set: (c, v) => c.autoroles = v },
      laundry: { label: "\u{1F9FA} Acc\xE8s blanchiment", desc: "Peut d\xE9poser (en plus du staff)", multi: false, get: (c) => [c.laundry.role].filter(Boolean), set: (c, v) => c.laundry.role = v[0] ?? null }
    };
    var PAGES = {
      home: { label: "\u{1F3E0} Accueil du setup", desc: "R\xE9sum\xE9 + cr\xE9ation automatique" },
      salons1: { label: "\u{1F4CD} Salons (1/2)", desc: "Bienvenue, d\xE9parts, ouverture, logs", keys: ["welcome", "goodbye", "status", "logs"] },
      salons2: { label: "\u{1F4CD} Salons (2/2)", desc: "Candidatures, service, archives, blanchiment", keys: ["applications", "service", "transcripts", "laundry"] },
      roles1: { label: "\u{1F465} R\xF4les (1/2)", desc: "Clients, employ\xE9s, recruteurs", roles: ["clients", "employees", "recruiters"] },
      roles2: { label: "\u{1F465} R\xF4les (2/2)", desc: "Staff, g\xE9rants quotas, arriv\xE9e, blanchiment", roles: ["staff", "managers", "autorole", "laundry"] },
      tickets1: { label: "\u{1F3AB} Ping par type de ticket (1/2)", desc: "Quel r\xF4le est ping\xE9 pour chaque demande", tcats: [0, 4] },
      tickets2: { label: "\u{1F3AB} Ping par type de ticket (2/2)", desc: "Types de ticket 5 \xE0 8", tcats: [4, 8] },
      modules: { label: "\u2699\uFE0F Modules", desc: "Activer / d\xE9sactiver" }
    };
    var chTxt = (id) => id ? `<#${id}>` : "`\u2014`";
    var roleTxt = (ids) => ids.length ? ids.map((r) => `<@&${r}>`).join(" ") : "`\u2014`";
    function pageSelect(current) {
      return new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId("setup:page").addOptions(Object.entries(PAGES).map(([k, p]) => ({ label: p.label, description: p.desc, value: k, default: k === current })))
      );
    }
    function view(guild, page = "home", notice = null) {
      const cfg = db.get(guild.id);
      const b = brand(guild);
      const e = branded(guild, "Setup").setTitle(`\u2699\uFE0F Configuration de ${b.name}`);
      const rows = [pageSelect(page)];
      if (page === "home") {
        const filled = Object.values(CHANNELS).filter((x) => x.get(cfg)).length;
        e.setDescription(
          `**Le plus simple :** clique sur **\u26A1 Tout cr\xE9er automatiquement**. Le bot cr\xE9e les cat\xE9gories et tous les salons d\xE9di\xE9s, les r\xE8gle et y poste les panneaux (tickets, recrutement, pointeuse).

Tu pr\xE9f\xE8res utiliser tes salons existants ? Choisis une page dans le menu ci-dessus et s\xE9lectionne-les.
\u200B`
        );
        e.addFields(
          { name: `\u{1F4CD} Salons (${filled}/${Object.keys(CHANNELS).length})`, value: Object.values(CHANNELS).map((x) => `${x.label} : ${chTxt(x.get(cfg))}`).join("\n"), inline: true },
          { name: "\u{1F465} R\xF4les", value: Object.values(ROLES).map((x) => `${x.label} : ${roleTxt(x.get(cfg))}`).join("\n"), inline: true }
        );
        rows.push(
          new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId("setup:auto").setLabel("Tout cr\xE9er automatiquement").setEmoji("\u26A1").setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId("setup:panels").setLabel("(Re)poster les panneaux").setEmoji("\u{1F4E8}").setStyle(ButtonStyle.Secondary)
          )
        );
      } else if (PAGES[page].keys) {
        e.setDescription("S\xE9lectionne le salon d\xE9di\xE9 dans chaque menu (vide = d\xE9sactiv\xE9). C'est enregistr\xE9 tout de suite.\n\n" + PAGES[page].keys.map((k) => `**${CHANNELS[k].label}** \u2014 ${CHANNELS[k].desc}
\u21B3 ${chTxt(CHANNELS[k].get(cfg))}`).join("\n\n"));
        for (const k of PAGES[page].keys) {
          const m = new ChannelSelectMenuBuilder().setCustomId(`setup:ch:${k}`).setPlaceholder(`${CHANNELS[k].label} \u2014 choisir un salon`).setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setMinValues(0).setMaxValues(1);
          const cur = CHANNELS[k].get(cfg);
          if (cur && guild.channels.cache.has(cur)) m.setDefaultChannels(cur);
          rows.push(new ActionRowBuilder().addComponents(m));
        }
      } else if (PAGES[page].roles) {
        e.setDescription("S\xE9lectionne les r\xF4les (vide = aucun).\n\n" + PAGES[page].roles.map((k) => `**${ROLES[k].label}** \u2014 ${ROLES[k].desc}
\u21B3 ${roleTxt(ROLES[k].get(cfg))}`).join("\n\n"));
        for (const k of PAGES[page].roles) {
          const m = new RoleSelectMenuBuilder().setCustomId(`setup:role:${k}`).setPlaceholder(`${ROLES[k].label} \u2014 choisir ${ROLES[k].multi ? "des r\xF4les" : "un r\xF4le"}`).setMinValues(0).setMaxValues(ROLES[k].multi ? 5 : 1);
          const cur = ROLES[k].get(cfg).filter((r) => guild.roles.cache.has(r));
          if (cur.length) m.setDefaultRoles(...cur);
          rows.push(new ActionRowBuilder().addComponents(m));
        }
      } else if (PAGES[page].tcats) {
        const cats = cfg.tickets.categories.slice(...PAGES[page].tcats);
        if (!cats.length) {
          e.setDescription("Aucun type de ticket ici. Utilise **\u26A1 Tout cr\xE9er automatiquement** (cr\xE9e Commande, Livraison, \xC9v\xE9nement, Partenariat, R\xE9clamation) ou `/ticket-config categorie-ajouter`.");
        } else {
          e.setDescription("Pour chaque type de demande, choisis le r\xF4le qui sera **ping\xE9 et ajout\xE9 au ticket**.\n\n" + cats.map((c) => `${c.emoji ?? "\u2022"} **${c.name}** \u2192 ${c.roleId ? `<@&${c.roleId}>` : "`aucun ping`"}`).join("\n") + "\n\n_Apr\xE8s un changement, repostez le panneau avec \u{1F4E8} sur la page Accueil si vous avez ajout\xE9 des types._");
          for (const c of cats) {
            const m = new RoleSelectMenuBuilder().setCustomId(`setup:tcat:${c.id}`).setPlaceholder(`${c.emoji ?? ""} ${c.name} \u2014 r\xF4le \xE0 pinger`.trim().slice(0, 150)).setMinValues(0).setMaxValues(1);
            if (c.roleId && guild.roles.cache.has(c.roleId)) m.setDefaultRoles(c.roleId);
            rows.push(new ActionRowBuilder().addComponents(m));
          }
        }
      } else if (page === "modules") {
        const t = (on) => on ? "\u{1F7E2}" : "\u{1F534}";
        e.setDescription(
          `${t(cfg.welcome.enabled)} **Message de bienvenue**
${t(cfg.welcome.card)} **Carte image de bienvenue**
${t(cfg.welcome.dm)} **MP de bienvenue**
${t(cfg.goodbye.enabled)} **Message de d\xE9part**
${t(cfg.company.recruitmentOpen)} **Candidatures ouvertes**
${t(cfg.company.serviceLog !== false)} **Journal de service** (copie des prises / fins dans le salon staff)

Clique pour activer / d\xE9sactiver.`
        );
        const btn = (id, label, on) => new ButtonBuilder().setCustomId(`setup:toggle:${id}`).setLabel(label).setStyle(on ? ButtonStyle.Primary : ButtonStyle.Secondary);
        rows.push(
          new ActionRowBuilder().addComponents(
            btn("welcome", "Bienvenue", cfg.welcome.enabled),
            btn("card", "Carte image", cfg.welcome.card),
            btn("dm", "MP bienvenue", cfg.welcome.dm),
            btn("goodbye", "D\xE9parts", cfg.goodbye.enabled),
            btn("recruit", "Candidatures", cfg.company.recruitmentOpen)
          ),
          new ActionRowBuilder().addComponents(btn("serviceLog", "Journal de service", cfg.company.serviceLog !== false))
        );
      }
      if (notice) e.addFields({ name: "\u200B", value: notice });
      return { embeds: [e], components: rows };
    }
    var created = /* @__PURE__ */ new Set();
    async function findOrCreate(guild, name, opts) {
      const existing = guild.channels.cache.find((c2) => c2.name === name && c2.type === opts.type && (opts.parent ? c2.parentId === opts.parent : true));
      if (existing) return existing;
      const c = await guild.channels.create({ name, ...opts });
      created.add(c.id);
      return c;
    }
    async function autoSetup(guild) {
      const cfg = db.get(guild.id);
      const b = brand(guild);
      const me = guild.members.me;
      const staffIds = [...new Set([...cfg.tickets.staffRoles, cfg.company.recruiterRole].filter((r) => r && guild.roles.cache.has(r)))];
      const emp = cfg.company.employeeRole && guild.roles.cache.has(cfg.company.employeeRole) ? cfg.company.employeeRole : null;
      const readOnly = [
        { id: guild.id, allow: [P.ViewChannel, P.ReadMessageHistory], deny: [P.SendMessages, P.CreatePublicThreads] },
        { id: me.id, allow: [P.ViewChannel, P.SendMessages, P.EmbedLinks, P.AttachFiles, P.ManageMessages] }
      ];
      const privateTo = (ids) => [
        { id: guild.id, deny: [P.ViewChannel] },
        { id: me.id, allow: [P.ViewChannel, P.SendMessages, P.EmbedLinks, P.AttachFiles, P.ManageChannels] },
        ...ids.map((id) => ({ id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory] }))
      ];
      const pub = await findOrCreate(guild, `${b.emoji ?? "\u{1F9C0}"} ${b.name.toUpperCase()}`, { type: ChannelType.GuildCategory });
      const staffCat = await findOrCreate(guild, `\u{1F512} STAFF ${b.name.toUpperCase()}`, { type: ChannelType.GuildCategory, permissionOverwrites: privateTo(staffIds) });
      const ticketCat = await findOrCreate(guild, "\u{1F3AB} TICKETS", { type: ChannelType.GuildCategory, permissionOverwrites: privateTo(staffIds) });
      const text = (name, parent, permissionOverwrites, topic) => findOrCreate(guild, name, { type: ChannelType.GuildText, parent: parent.id, permissionOverwrites, topic });
      const ch = {
        welcome: await text("\u{1F44B}\u30FBbienvenue", pub, readOnly, `Bienvenue chez ${b.name} !`),
        news: await text("\u{1F4E2}\u30FBannonces", pub, readOnly, `Les annonces de ${b.name}`),
        status: await text("\u{1F7E2}\u30FBouverture", pub, readOnly, "Ouvert / ferm\xE9 en direct"),
        menu: await text("\u{1F37D}\uFE0F\u30FBla-carte", pub, readOnly, "Nos produits et nos prix"),
        support: await text("\u{1F3AB}\u30FBcommandes-support", pub, readOnly, "Ouvre un ticket ici"),
        recruit: await text("\u{1F4BC}\u30FBrecrutement", pub, readOnly, "Postule pour rejoindre l'\xE9quipe"),
        clock: await text("\u{1F552}\u30FBpointeuse", pub, emp ? privateTo([...staffIds, emp]) : readOnly, "Prise et fin de service (employ\xE9s)"),
        applications: await text("\u{1F4DD}\u30FBcandidatures", staffCat, void 0, "Candidatures re\xE7ues"),
        service: await text("\u{1F4D2}\u30FBjournal-service", staffCat, void 0, "Historique des services"),
        transcripts: await text("\u{1F5C2}\uFE0F\u30FBarchives-tickets", staffCat, void 0, "Copies des tickets ferm\xE9s"),
        logs: await text("\u{1F4DC}\u30FBlogs", staffCat, void 0, "Logs du serveur"),
        laundry: await text("\u{1F9FA}\u30FBblanchiment", staffCat, cfg.laundry.role && guild.roles.cache.has(cfg.laundry.role) ? privateTo([...staffIds, cfg.laundry.role]) : void 0, "D\xE9p\xF4ts de blanchiment")
      };
      cfg.welcome.channel = ch.welcome.id;
      cfg.welcome.enabled = true;
      cfg.goodbye.channel = ch.welcome.id;
      cfg.goodbye.enabled = true;
      cfg.company.statusChannel = ch.status.id;
      cfg.company.applicationsChannel = ch.applications.id;
      cfg.company.serviceChannel = ch.service.id;
      cfg.tickets.transcripts = ch.transcripts.id;
      cfg.logs.channel = ch.logs.id;
      cfg.laundry.channel = ch.laundry.id;
      await require_dossier().ensureCategory(guild);
      if (!cfg.tickets.categories.length) {
        const defs = [
          ["Commande", "\u{1F9FE}", "Passer une commande \xE0 emporter"],
          ["Livraison", "\u{1F6F5}", "Se faire livrer en ville"],
          ["\xC9v\xE9nement / Traiteur", "\u{1F389}", "Privatisation, buffet, mariage RP"],
          ["Partenariat", "\u{1F91D}", "Proposer un partenariat"],
          ["R\xE9clamation", "\u26A0\uFE0F", "Un souci avec une commande"]
        ];
        cfg.tickets.categories = defs.map(([name, emoji, description], k) => ({ id: Date.now().toString(36) + k + Math.random().toString(36).slice(2, 6), name, emoji, description, roleId: null, parentId: ticketCat.id }));
      } else {
        for (const c of cfg.tickets.categories) if (!c.parentId) c.parentId = ticketCat.id;
      }
      db.save();
      const fresh = Object.fromEntries(Object.entries(ch).filter(([, c]) => created.has(c.id)));
      await postPanels(guild, fresh, true);
      return ch;
    }
    async function postPanels(guild, ch = null, onlyGiven = false) {
      const cfg = db.get(guild.id);
      const { buildRecruitPanel } = require_recrutement();
      const { buildServicePanel } = require_service();
      const find = (name, fallback) => ch?.[name] || (onlyGiven ? null : guild.channels.cache.find((c) => c.name === fallback));
      const done = [];
      const support = find("support", "\u{1F3AB}\u30FBcommandes-support");
      if (support && cfg.tickets.categories.length) {
        await support.send(await buildPanel(guild, {}));
        done.push(`\u{1F3AB} Tickets \u2192 ${support}`);
      }
      const recruit = find("recruit", "\u{1F4BC}\u30FBrecrutement");
      if (recruit) {
        await recruit.send(await buildRecruitPanel(guild, { postes: "Cuisinier, Serveur, Livreur" }));
        done.push(`\u{1F4BC} Recrutement \u2192 ${recruit}`);
      }
      const laundry = find("laundry", "\u{1F9FA}\u30FBblanchiment");
      if (laundry) {
        await laundry.send(await require_blanchiment().buildLaundryPanel(guild));
        done.push(`\u{1F9FA} Blanchiment \u2192 ${laundry}`);
      }
      const clock = find("clock", "\u{1F552}\u30FBpointeuse");
      if (clock) {
        await clock.send(await buildServicePanel(guild));
        done.push(`\u{1F552} Pointeuse \u2192 ${clock}`);
      }
      return done;
    }
    module2.exports = {
      prefix: "setup",
      data: new SlashCommandBuilder().setName("setup").setDescription("Configurer tout le bot avec des menus (salons, r\xF4les, modules)").setDefaultMemberPermissions(P.ManageGuild),
      async execute(i) {
        return i.reply({ ...view(i.guild, "home"), flags: MessageFlags.Ephemeral });
      },
      async handleComponent(i) {
        if (!i.memberPermissions.has(P.ManageGuild)) return i.reply({ embeds: [err("R\xE9serv\xE9 aux administrateurs.")], flags: MessageFlags.Ephemeral });
        const [, action, key] = i.customId.split(":");
        const cfg = db.get(i.guildId);
        if (action === "page") return i.update(view(i.guild, i.values[0]));
        if (action === "ch") {
          CHANNELS[key].set(cfg, i.values[0] ?? null);
          db.save();
          const page = Object.keys(PAGES).find((p) => PAGES[p].keys?.includes(key));
          return i.update(view(i.guild, page, `\u2705 ${CHANNELS[key].label} : ${chTxt(i.values[0])}`));
        }
        if (action === "role") {
          let ids = [...i.values];
          if (key === "autorole") {
            const top = i.guild.members.me.roles.highest.position;
            const bad = ids.filter((id) => (i.guild.roles.cache.get(id)?.position ?? 0) >= top);
            ids = ids.filter((id) => !bad.includes(id));
            if (bad.length) {
              ROLES[key].set(cfg, ids);
              db.save();
              return i.update(view(i.guild, "roles2", `\u26A0\uFE0F ${bad.map((r) => `<@&${r}>`).join(" ")} est au-dessus du r\xF4le du bot : monte le r\xF4le du bot dans Param\xE8tres \u2192 R\xF4les.`));
            }
          }
          ROLES[key].set(cfg, ids);
          db.save();
          const page = Object.keys(PAGES).find((p) => PAGES[p].roles?.includes(key));
          return i.update(view(i.guild, page, `\u2705 ${ROLES[key].label} : ${roleTxt(ids)}`));
        }
        if (action === "tcat") {
          const cat = cfg.tickets.categories.find((c) => c.id === key);
          if (!cat) return i.update(view(i.guild, "tickets1", "\u26A0\uFE0F Ce type de ticket n'existe plus."));
          cat.roleId = i.values[0] ?? null;
          db.save();
          const idx = cfg.tickets.categories.indexOf(cat);
          const role = cat.roleId && i.guild.roles.cache.get(cat.roleId);
          let note = `\u2705 ${cat.name} \u2192 ${role ?? "aucun ping"}`;
          if (role && !role.mentionable && !i.guild.members.me.permissions.has(P.MentionEveryone))
            note += `
\u26A0\uFE0F ${role} n'est pas mentionnable : active \xAB Autoriser tout le monde \xE0 @mentionner ce r\xF4le \xBB dans ses param\xE8tres.`;
          return i.update(view(i.guild, idx < 4 ? "tickets1" : "tickets2", note));
        }
        if (action === "toggle") {
          const map = {
            welcome: () => cfg.welcome.enabled = !cfg.welcome.enabled,
            card: () => cfg.welcome.card = !cfg.welcome.card,
            dm: () => cfg.welcome.dm = !cfg.welcome.dm,
            goodbye: () => cfg.goodbye.enabled = !cfg.goodbye.enabled,
            recruit: () => cfg.company.recruitmentOpen = !cfg.company.recruitmentOpen,
            serviceLog: () => cfg.company.serviceLog = cfg.company.serviceLog === false
          };
          map[key]?.();
          db.save();
          return i.update(view(i.guild, "modules"));
        }
        if (action === "auto" || action === "panels") {
          if (!i.guild.members.me.permissions.has(P.ManageChannels) || !i.guild.members.me.permissions.has(P.ManageRoles))
            return i.reply({ embeds: [err("Le bot a besoin de la permission **Administrateur** (ou G\xE9rer les salons + G\xE9rer les r\xF4les).")], flags: MessageFlags.Ephemeral });
          await i.update({ embeds: [branded(i.guild, "Setup").setDescription("\u23F3 Cr\xE9ation en cours\u2026 (quelques secondes)")], components: [] });
          if (action === "auto") {
            const ch = await autoSetup(i.guild);
            const done2 = Object.values(ch).map((c) => `${c}`).join(" ");
            return i.editReply(view(i.guild, "home", `\u2705 **C'est pr\xEAt !** Salons cr\xE9\xE9s et r\xE9gl\xE9s : ${done2}

\u{1F449} Derni\xE8re \xE9tape : choisis tes r\xF4les dans **\u{1F465} R\xF4les**, puis le r\xF4le \xE0 pinger pour chaque demande dans **\u{1F3AB} Ping par type de ticket**.`));
          }
          const done = await postPanels(i.guild);
          return i.editReply(view(i.guild, "home", done.length ? `\u2705 Panneaux post\xE9s :
${done.join("\n")}` : "\u26A0\uFE0F Aucun salon de panneaux trouv\xE9 : utilise d'abord **\u26A1 Tout cr\xE9er automatiquement**."));
        }
      }
    };
  }
});

// src/commands/ticket.js
var require_ticket = __commonJS({
  "src/commands/ticket.js"(exports2, module2) {
    var {
      SlashCommandBuilder,
      ModalBuilder,
      TextInputBuilder,
      TextInputStyle,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle,
      MessageFlags
    } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, base } = require_embed();
    var { createTicket, closeTicket, ticketButtons, isStaff, USER_PERMS } = require_tickets();
    module2.exports = {
      prefix: "ticket",
      data: new SlashCommandBuilder().setName("ticket").setDescription("G\xE9rer le ticket actuel").addSubcommand((s) => s.setName("ajouter").setDescription("Ajouter un membre au ticket").addUserOption((o) => o.setName("membre").setDescription("Membre").setRequired(true))).addSubcommand((s) => s.setName("retirer").setDescription("Retirer un membre du ticket").addUserOption((o) => o.setName("membre").setDescription("Membre").setRequired(true))).addSubcommand((s) => s.setName("renommer").setDescription("Renommer le ticket").addStringOption((o) => o.setName("nom").setDescription("Nouveau nom").setRequired(true).setMaxLength(90))).addSubcommand((s) => s.setName("fermer").setDescription("Fermer le ticket")),
      async execute(i) {
        const cfg = db.get(i.guildId).tickets;
        const t = cfg.open[i.channelId];
        if (!t) return reply(i, err("Cette commande s'utilise dans un ticket."));
        const sub = i.options.getSubcommand();
        if (sub === "fermer") {
          if (!isStaff(i.member, cfg, t) && i.user.id !== t.userId) return reply(i, err("Tu ne peux pas fermer ce ticket."));
          await i.reply({ embeds: [base(i.guild).setDescription("\u{1F512} Fermeture en cours\u2026")] });
          return closeTicket(i.channel, i.user);
        }
        if (!isStaff(i.member, cfg, t)) return reply(i, err("R\xE9serv\xE9 au staff."));
        if (sub === "ajouter") {
          const u = i.options.getUser("membre");
          await i.channel.permissionOverwrites.edit(u.id, toFlags(USER_PERMS, true));
          return i.reply({ embeds: [base(i.guild).setDescription(`\u2795 ${u} a \xE9t\xE9 ajout\xE9 au ticket par ${i.user}.`)] });
        }
        if (sub === "retirer") {
          const u = i.options.getUser("membre");
          if (u.id === t.userId) return reply(i, err("Impossible de retirer l'auteur du ticket."));
          await i.channel.permissionOverwrites.delete(u.id).catch(() => {
          });
          return i.reply({ embeds: [base(i.guild).setDescription(`\u2796 ${u} a \xE9t\xE9 retir\xE9 du ticket.`)] });
        }
        if (sub === "renommer") {
          await i.channel.setName(i.options.getString("nom"));
          return reply(i, ok("Ticket renomm\xE9."));
        }
      },
      async handleComponent(i) {
        const [, action, arg] = i.customId.split(":");
        const cfg = db.get(i.guildId).tickets;
        if (action === "open" && i.isStringSelectMenu()) {
          const cat = cfg.categories.find((c) => c.id === i.values[0]);
          if (!cat) return reply(i, err("Cette cat\xE9gorie n'existe plus."));
          const already = Object.entries(cfg.open).find(([cid, tk]) => tk.userId === i.user.id && i.guild.channels.cache.has(cid));
          if (already) return reply(i, err(`Tu as d\xE9j\xE0 un ticket ouvert : <#${already[0]}>`));
          const isRecruit = /recrut|candidat|postul|embauche/.test(cat.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
          const modal = new ModalBuilder().setCustomId(`ticket:modal:${cat.id}`).setTitle(`${cat.name}`.slice(0, 45));
          if (isRecruit) modal.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("nomrp").setLabel("Pr\xE9nom et nom RP").setStyle(TextInputStyle.Short).setMinLength(2).setMaxLength(60).setPlaceholder("Ex : Marco Fontana").setRequired(true)));
          modal.addComponents(
            new ActionRowBuilder().addComponents(
              new TextInputBuilder().setCustomId("raison").setLabel(isRecruit ? "Ta candidature (exp\xE9rience, motivation\u2026)" : "Explique ta demande").setStyle(TextInputStyle.Paragraph).setMinLength(5).setMaxLength(1e3).setRequired(true)
            )
          );
          return i.showModal(modal);
        }
        if (action === "modal" && i.isModalSubmit()) {
          const cat = cfg.categories.find((c) => c.id === arg);
          if (!cat) return reply(i, err("Cette cat\xE9gorie n'existe plus."));
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          let rpName = null;
          try {
            rpName = i.fields.getTextInputValue("nomrp")?.trim() || null;
          } catch {
          }
          const res = await createTicket(i, cat, i.fields.getTextInputValue("raison"), rpName);
          if (res.error) return reply(i, err(res.error));
          return reply(i, ok(`Ton ticket est ouvert : ${res.channel}`));
        }
        const t = cfg.open[i.channelId];
        if (!t) return reply(i, err("Ce ticket n'est plus actif."));
        if (action === "claim") {
          if (!isStaff(i.member, cfg, t)) return reply(i, err("Seul le staff peut prendre en charge un ticket."));
          if (t.claimedBy) return reply(i, err(`D\xE9j\xE0 pris en charge par <@${t.claimedBy}>.`));
          t.claimedBy = i.user.id;
          db.save();
          const embed = base(i.guild).setDescription(`\u{1F64B} ${i.user} prend en charge ce ticket.`);
          await i.update({ components: [ticketButtons(true)] });
          return i.channel.send({ embeds: [embed] });
        }
        if (action === "close") {
          if (!isStaff(i.member, cfg, t) && i.user.id !== t.userId) return reply(i, err("Tu ne peux pas fermer ce ticket."));
          return i.reply({
            embeds: [base(i.guild).setDescription("Es-tu s\xFBr de vouloir fermer ce ticket ? Une copie sera conserv\xE9e.")],
            components: [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("ticket:confirm").setLabel("Confirmer").setEmoji("\u{1F512}").setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId("ticket:cancel").setLabel("Annuler").setStyle(ButtonStyle.Secondary)
              )
            ],
            flags: MessageFlags.Ephemeral
          });
        }
        if (action === "confirm") {
          await i.update({ embeds: [base(i.guild).setDescription("\u{1F512} Fermeture en cours\u2026")], components: [] });
          return closeTicket(i.channel, i.user);
        }
        if (action === "cancel") {
          return i.update({ embeds: [base(i.guild).setDescription("Fermeture annul\xE9e.")], components: [] });
        }
      }
    };
    function toFlags(perms, value) {
      const { PermissionsBitField } = require("discord.js");
      const out = {};
      for (const p of perms) {
        const name = Object.keys(PermissionsBitField.Flags).find((k) => PermissionsBitField.Flags[k] === p);
        if (name) out[name] = value;
      }
      return out;
    }
  }
});

// src/commands/ticket-config.js
var require_ticket_config = __commonJS({
  "src/commands/ticket-config.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require("discord.js");
    var db = require_db();
    var { ok, err, reply, base, isUrl } = require_embed();
    var { buildPanel, emojiObj } = require_tickets();
    module2.exports = {
      data: new SlashCommandBuilder().setName("ticket-config").setDescription("Configurer le syst\xE8me de tickets").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addSubcommand((s) => s.setName("categorie-ajouter").setDescription("Ajouter un type de demande (avec le r\xF4le \xE0 pinger)").addStringOption((o) => o.setName("nom").setDescription("Ex : Support, Recrutement, Partenariat\u2026").setRequired(true).setMaxLength(40)).addRoleOption((o) => o.setName("role").setDescription("R\xF4le ping\xE9 et ajout\xE9 au ticket pour ce type de demande")).addStringOption((o) => o.setName("emoji").setDescription("Emoji affich\xE9 (ex : \u{1F6E0}\uFE0F)")).addStringOption((o) => o.setName("description").setDescription("Courte description dans le menu").setMaxLength(100)).addChannelOption((o) => o.setName("dossier").setDescription("Cat\xE9gorie Discord o\xF9 cr\xE9er ces tickets").addChannelTypes(ChannelType.GuildCategory))).addSubcommand((s) => s.setName("categorie-supprimer").setDescription("Supprimer un type de demande").addStringOption((o) => o.setName("nom").setDescription("Cat\xE9gorie").setRequired(true).setAutocomplete(true))).addSubcommand((s) => s.setName("categories").setDescription("Voir les types de demande configur\xE9s")).addSubcommand((s) => s.setName("staff").setDescription("R\xF4le staff qui voit TOUS les tickets").addStringOption((o) => o.setName("action").setDescription("Ajouter ou retirer").setRequired(true).addChoices({ name: "Ajouter", value: "add" }, { name: "Retirer", value: "remove" })).addRoleOption((o) => o.setName("role").setDescription("R\xF4le").setRequired(true))).addSubcommand((s) => s.setName("transcripts").setDescription("Salon o\xF9 arrivent les copies des tickets ferm\xE9s").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText).setRequired(true))).addSubcommand((s) => s.setName("panel").setDescription("Envoyer le panneau de tickets").addChannelOption((o) => o.setName("salon").setDescription("Salon").addChannelTypes(ChannelType.GuildText).setRequired(true)).addStringOption((o) => o.setName("titre").setDescription("Titre du panneau").setMaxLength(256)).addStringOption((o) => o.setName("description").setDescription("Texte du panneau (\\n = retour \xE0 la ligne)").setMaxLength(2e3)).addStringOption((o) => o.setName("image").setDescription("Lien d'une banni\xE8re"))),
      async autocomplete(i) {
        const q = i.options.getFocused().toLowerCase();
        const cats = db.get(i.guildId).tickets.categories;
        await i.respond(cats.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 25).map((c) => ({ name: c.name, value: c.id })));
      },
      async execute(i) {
        const cfg = db.get(i.guildId).tickets;
        const sub = i.options.getSubcommand();
        if (sub === "categorie-ajouter") {
          if (cfg.categories.length >= 25) return reply(i, err("Maximum 25 cat\xE9gories."));
          const name = i.options.getString("nom");
          if (cfg.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) return reply(i, err("Cette cat\xE9gorie existe d\xE9j\xE0."));
          const role = i.options.getRole("role");
          const emoji = i.options.getString("emoji");
          cfg.categories.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            name,
            roleId: role?.id ?? null,
            emoji: emoji && emojiObj(emoji) ? emoji.trim() : null,
            description: i.options.getString("description"),
            parentId: i.options.getChannel("dossier")?.id ?? null
          });
          db.save();
          let msg = `Cat\xE9gorie **${name}** ajout\xE9e${role ? ` \u2014 ${role} sera ping\xE9 \xE0 chaque ouverture` : ""}.
Renvoie le panneau avec \`/ticket-config panel\` pour la faire appara\xEEtre.`;
          if (role && !role.mentionable && !i.guild.members.me.permissions.has(PermissionFlagsBits.MentionEveryone))
            msg += `
\u26A0\uFE0F ${role} n'est pas mentionnable : active \xAB Autoriser tout le monde \xE0 mentionner ce r\xF4le \xBB ou donne au bot la permission de mentionner tous les r\xF4les.`;
          if (emoji && !emojiObj(emoji)) msg += "\n\u26A0\uFE0F Emoji non reconnu, ignor\xE9.";
          return reply(i, ok(msg));
        }
        if (sub === "categorie-supprimer") {
          const val = i.options.getString("nom");
          const before = cfg.categories.length;
          cfg.categories = cfg.categories.filter((c) => c.id !== val && c.name.toLowerCase() !== val.toLowerCase());
          if (cfg.categories.length === before) return reply(i, err("Cat\xE9gorie introuvable."));
          db.save();
          return reply(i, ok("Cat\xE9gorie supprim\xE9e. Renvoie le panneau pour mettre le menu \xE0 jour."));
        }
        if (sub === "categories") {
          const e = base(i.guild).setTitle("\u{1F3AB} Types de demande");
          if (!cfg.categories.length) e.setDescription("*Aucune cat\xE9gorie. Ajoute-en avec `/ticket-config categorie-ajouter`.*");
          else
            e.setDescription(
              cfg.categories.map((c) => `${c.emoji ?? "\u2022"} **${c.name}** \u2192 ${c.roleId ? `<@&${c.roleId}>` : "aucun ping"}${c.parentId ? ` \u2022 dossier <#${c.parentId}>` : ""}`).join("\n")
            );
          e.addFields(
            { name: "Staff (tous les tickets)", value: cfg.staffRoles.map((r) => `<@&${r}>`).join(" ") || "Aucun", inline: true },
            { name: "Transcripts", value: cfg.transcripts ? `<#${cfg.transcripts}>` : "Salon des logs", inline: true },
            { name: "Tickets ouverts", value: String(Object.keys(cfg.open).length), inline: true }
          );
          return reply(i, e);
        }
        if (sub === "staff") {
          const role = i.options.getRole("role");
          if (i.options.getString("action") === "add") {
            if (!cfg.staffRoles.includes(role.id)) cfg.staffRoles.push(role.id);
          } else cfg.staffRoles = cfg.staffRoles.filter((r) => r !== role.id);
          db.save();
          return reply(i, ok(`R\xF4les staff : ${cfg.staffRoles.map((r) => `<@&${r}>`).join(" ") || "aucun"}`));
        }
        if (sub === "transcripts") {
          cfg.transcripts = i.options.getChannel("salon").id;
          db.save();
          return reply(i, ok(`Les copies des tickets ferm\xE9s iront dans <#${cfg.transcripts}>.`));
        }
        if (sub === "panel") {
          if (!cfg.categories.length) return reply(i, err("Ajoute d'abord au moins une cat\xE9gorie avec `/ticket-config categorie-ajouter`."));
          const image = i.options.getString("image");
          if (image && !isUrl(image)) return reply(i, err("Lien d'image invalide."));
          const channel = i.options.getChannel("salon");
          await i.deferReply({ flags: MessageFlags.Ephemeral });
          const desc = i.options.getString("description")?.replaceAll("\\n", "\n");
          const msg = await channel.send(await buildPanel(i.guild, { title: i.options.getString("titre"), description: desc, image }));
          return reply(i, ok(`Panneau envoy\xE9 : ${msg.url}`));
        }
      }
    };
  }
});

// src/events/channelDelete.js
var require_channelDelete = __commonJS({
  "src/events/channelDelete.js"(exports2, module2) {
    var { Events } = require("discord.js");
    var db = require_db();
    module2.exports = {
      name: Events.ChannelDelete,
      async execute(channel) {
        if (!channel.guild) return;
        const t = db.get(channel.guild.id).tickets;
        if (t.open[channel.id]) {
          delete t.open[channel.id];
          db.save();
        }
      }
    };
  }
});

// src/utils/panel.js
var require_panel = __commonJS({
  "src/utils/panel.js"(exports2, module2) {
    var http = require("http");
    var crypto = require("crypto");
    var { ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
    var db = require_db();
    var { branded, brand, base, isUrl, fill } = require_embed();
    var { bannerFor, makeBanner, makeCard } = require_card();
    var { log } = require_logs();
    var Q = require_quota();
    var D = require_dossier();
    var tokens = /* @__PURE__ */ new Map();
    var TOKEN_TTL = 7 * 24 * 3600 * 1e3;
    var fails = /* @__PURE__ */ new Map();
    var HttpError = class extends Error {
      constructor(status, message) {
        super(message);
        this.status = status;
      }
    };
    var str = (v, max = 4e3) => (v === void 0 || v === null ? "" : String(v)).slice(0, max);
    var idOrNull = (v) => v && /^\d{5,25}$/.test(String(v)) ? String(v) : null;
    var ids = (arr, max = 25) => Array.isArray(arr) ? [...new Set(arr.map(idOrNull).filter(Boolean))].slice(0, max) : [];
    var bool = (v) => v === true || v === "true" || v === 1 || v === "on";
    var numOr = (v, d) => {
      const n = Number(String(v ?? "").replace(",", "."));
      return Number.isFinite(n) ? n : d;
    };
    var money = (n) => `${Number(n).toLocaleString("fr-BE", { maximumFractionDigits: 2 })} $`;
    function readBody(req) {
      return new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (c) => {
          data += c;
          if (data.length > 2e6) {
            reject(new HttpError(413, "Requ\xEAte trop grande."));
            req.destroy();
          }
        });
        req.on("end", () => {
          if (!data) return resolve({});
          try {
            resolve(JSON.parse(data));
          } catch {
            reject(new HttpError(400, "JSON invalide."));
          }
        });
        req.on("error", reject);
      });
    }
    function auth(req) {
      const h = req.headers.authorization || "";
      const t = h.startsWith("Bearer ") ? h.slice(7) : null;
      const exp = t && tokens.get(t);
      if (!exp || exp < Date.now()) {
        if (t) tokens.delete(t);
        throw new HttpError(401, "Session expir\xE9e, reconnecte-toi.");
      }
      return t;
    }
    var CH_TYPE = { [ChannelType.GuildText]: "text", [ChannelType.GuildAnnouncement]: "news", [ChannelType.GuildCategory]: "category", [ChannelType.GuildVoice]: "voice", [ChannelType.GuildForum]: "forum", [ChannelType.GuildStageVoice]: "stage" };
    async function guildData(guild) {
      const cfg = db.get(guild.id);
      const me = guild.members.me;
      const top = me?.roles.highest.position ?? 0;
      if (guild.members.cache.size < Math.min(guild.memberCount, 1e3)) await guild.members.fetch().catch(() => {
      });
      const empRole = cfg.company.employeeRole;
      return {
        botId: guild.client.user.id,
        guild: { id: guild.id, name: guild.name, icon: guild.iconURL({ size: 128, extension: "png" }), memberCount: guild.memberCount },
        config: cfg,
        channels: guild.channels.cache.filter((c) => CH_TYPE[c.type]).map((c) => ({ id: c.id, name: c.name, type: CH_TYPE[c.type], parentId: c.parentId, position: c.rawPosition ?? c.position ?? 0 })),
        roles: guild.roles.cache.filter((r) => r.id !== guild.id).sort((a, b) => b.position - a.position).map((r) => ({ id: r.id, name: r.name, color: r.hexColor === "#000000" ? null : r.hexColor, assignable: !r.managed && r.position < top })),
        members: guild.members.cache.filter((m) => !m.user.bot).first(1e3).map((m) => ({ id: m.id, name: m.displayName, username: m.user.username, avatar: m.displayAvatarURL({ size: 64, extension: "png" }), employee: !!(empRole && m.roles.cache.has(empRole)) }))
      };
    }
    function applyConfig(guild, body) {
      const cfg = db.get(guild.id);
      const warnings = [];
      const chk = (id, label) => {
        const v = idOrNull(id);
        if (v && !guild.channels.cache.has(v)) warnings.push(`${label} : salon introuvable.`);
        return v;
      };
      if (body.brand) {
        const b = body.brand;
        if (b.name !== void 0) cfg.brand.name = str(b.name, 40) || cfg.brand.name;
        if (b.slogan !== void 0) cfg.brand.slogan = str(b.slogan, 100);
        if (b.emoji !== void 0) cfg.brand.emoji = str(b.emoji, 20) || "\u{1F9C0}";
        if (b.logo !== void 0) cfg.brand.logo = isUrl(b.logo) ? b.logo.trim() : null;
        if (b.banner !== void 0) cfg.brand.banner = isUrl(b.banner) ? b.banner.trim() : null;
        if (b.theme !== void 0) cfg.brand.theme = b.theme === "simple" ? "simple" : "montagne";
        if (b.logo && !isUrl(b.logo)) warnings.push("Logo : lien invalide, ignor\xE9.");
        if (b.banner && !isUrl(b.banner)) warnings.push("Banni\xE8re : lien invalide, ignor\xE9.");
      }
      if (body.company) {
        const c = body.company;
        for (const [k, label] of [["statusChannel", "Ouverture"], ["applicationsChannel", "Candidatures"], ["serviceChannel", "Journal de service"]]) if (c[k] !== void 0) cfg.company[k] = chk(c[k], label);
        for (const k of ["clientRole", "employeeRole", "recruiterRole"]) if (c[k] !== void 0) cfg.company[k] = idOrNull(c[k]);
        if (c.recruitmentOpen !== void 0) cfg.company.recruitmentOpen = bool(c.recruitmentOpen);
        if (c.serviceLog !== void 0) cfg.company.serviceLog = bool(c.serviceLog);
      }
      if (body.logs && body.logs.channel !== void 0) cfg.logs.channel = chk(body.logs.channel, "Logs");
      if (body.autoroles !== void 0) {
        const top = guild.members.me.roles.highest.position;
        const list = ids(body.autoroles);
        const bad = list.filter((r) => (guild.roles.cache.get(r)?.position ?? 0) >= top);
        if (bad.length) warnings.push(`R\xF4le(s) \xE0 l'arriv\xE9e au-dessus du r\xF4le du bot, ignor\xE9s : ${bad.map((r) => guild.roles.cache.get(r)?.name ?? r).join(", ")}`);
        cfg.autoroles = list.filter((r) => !bad.includes(r));
      }
      if (body.welcome) {
        const w = body.welcome;
        for (const k of ["enabled", "mention", "card", "dm"]) if (w[k] !== void 0) cfg.welcome[k] = bool(w[k]);
        if (w.channel !== void 0) cfg.welcome.channel = chk(w.channel, "Bienvenue");
        for (const [k, m] of [["title", 256], ["message", 4e3], ["cardTitle", 40], ["cardSubtitle", 80], ["dmMessage", 1500]]) if (w[k] !== void 0) cfg.welcome[k] = str(w[k], m);
        if (w.background !== void 0) cfg.welcome.background = isUrl(w.background) ? w.background.trim() : null;
      }
      if (body.goodbye) {
        const g = body.goodbye;
        if (g.enabled !== void 0) cfg.goodbye.enabled = bool(g.enabled);
        if (g.channel !== void 0) cfg.goodbye.channel = chk(g.channel, "D\xE9parts");
        if (g.title !== void 0) cfg.goodbye.title = str(g.title, 256);
        if (g.message !== void 0) cfg.goodbye.message = str(g.message, 4e3);
      }
      if (body.tickets) {
        const t = body.tickets;
        if (t.staffRoles !== void 0) cfg.tickets.staffRoles = ids(t.staffRoles);
        if (t.transcripts !== void 0) cfg.tickets.transcripts = chk(t.transcripts, "Archives tickets");
        if (Array.isArray(t.categories)) {
          cfg.tickets.categories = t.categories.filter((c) => str(c.name).trim()).slice(0, 25).map((c, k) => ({
            id: str(c.id, 40) || Date.now().toString(36) + k + Math.random().toString(36).slice(2, 6),
            name: str(c.name, 40).trim(),
            emoji: str(c.emoji, 60).trim() || null,
            description: str(c.description, 100).trim() || null,
            roleId: idOrNull(c.roleId),
            parentId: idOrNull(c.parentId)
          }));
        }
      }
      if (body.menu && Array.isArray(body.menu.items)) {
        const old = cfg.menu.items;
        cfg.menu.items = body.menu.items.slice(0, 25).map((x, k) => {
          const prev = old.find((o) => x.id && o.id === x.id || o.name === x.name) || {};
          return {
            id: str(x.id, 40) || prev.id || Date.now().toString(36) + k + Math.random().toString(36).slice(2, 6),
            name: str(x.name, 60).trim() || "Produit",
            price: Math.max(0, numOr(x.price, 0)),
            category: str(x.category, 40).trim() || "\u{1F37D}\uFE0F Menus",
            description: str(x.description, 120).trim() || null,
            pay: x.pay !== void 0 ? x.pay === "" || x.pay === null ? null : Math.max(0, numOr(x.pay, 0)) : prev.pay ?? null
          };
        });
      }
      if (body.quota) {
        const q = body.quota;
        if (q.name !== void 0) cfg.quota.name = str(q.name, 60) || cfg.quota.name;
        if (q.unit !== void 0) cfg.quota.unit = str(q.unit, 10) || "$";
        if (q.goal !== void 0) cfg.quota.goal = Math.max(0, numOr(q.goal, cfg.quota.goal));
        if (q.managerRoles !== void 0) cfg.quota.managerRoles = ids(q.managerRoles);
        if (q.goals && typeof q.goals === "object") {
          cfg.quota.goals = {};
          for (const [k, v] of Object.entries(q.goals)) if (idOrNull(k) && Number.isFinite(Number(v))) cfg.quota.goals[k] = Math.max(0, Number(v));
        }
      }
      if (body.pay) {
        const p = body.pay;
        if (p.commission !== void 0) cfg.pay.commission = Math.min(100, Math.max(0, numOr(p.commission, cfg.pay.commission)));
        if (p.bonus !== void 0) cfg.pay.bonus = Math.max(0, numOr(p.bonus, 0));
        if (p.hourly !== void 0) cfg.pay.hourly = Math.max(0, numOr(p.hourly, 0));
        if (p.tier !== void 0) cfg.pay.tier = { threshold: Math.max(0, Math.round(numOr(p.tier?.threshold, 0))), amount: Math.max(0, numOr(p.tier?.amount, 0)) };
        if (p.salePrice !== void 0) cfg.pay.salePrice = Math.max(0, numOr(p.salePrice, 0));
        if (p.rankPrimes !== void 0) cfg.pay.rankPrimes = (Array.isArray(p.rankPrimes) ? p.rankPrimes : []).slice(0, 3).map((n) => Math.max(0, numOr(n, 0)));
        if (p.bilanChannel !== void 0) cfg.pay.bilanChannel = chk(p.bilanChannel, "Bilan de la paie");
        if (Array.isArray(p.grades) && p.grades.length) {
          const seen = /* @__PURE__ */ new Set();
          cfg.pay.grades = p.grades.slice(0, 15).filter((g) => str(g?.name).trim()).map((g, k) => {
            let id = /^[a-z0-9-]{1,30}$/.test(String(g.id || "")) ? g.id : str(g.name).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "grade";
            while (seen.has(id)) id += "-" + k;
            seen.add(id);
            return { id, name: str(g.name, 40).trim(), priceBefore: Math.max(0, numOr(g.priceBefore, 0)), priceAfter: Math.max(0, numOr(g.priceAfter, 0)), roleId: idOrNull(g.roleId), promoteAtPct: Math.max(0, numOr(g.promoteAtPct, 0)), promoteStreak: Math.max(0, Math.round(numOr(g.promoteStreak, 0))), percent: Math.max(0, Math.min(1e3, numOr(g.percent, 0))), noQuota: bool(g.noQuota), noRank: bool(g.noRank) };
          });
          if (!cfg.pay.grades.length) warnings.push("Il faut au moins un grade.");
          for (const st of Object.values(cfg.pay.staff || {})) if (!cfg.pay.grades.some((g) => g.id === st.grade)) st.grade = cfg.pay.grades[0]?.id;
        }

      }
      if (body.laundry) {
        const l = body.laundry;
        if (l.fee !== void 0) cfg.laundry.fee = Math.min(100, Math.max(0, numOr(l.fee, 8)));
        if (l.hours !== void 0) cfg.laundry.hours = Math.max(0, numOr(l.hours, 18));
        if (l.role !== void 0) cfg.laundry.role = idOrNull(l.role);
        if (l.channel !== void 0) cfg.laundry.channel = chk(l.channel, "Blanchiment");
      }
      db.save();
      return warnings;
    }
    var textChannel = (guild, id) => {
      const ch = idOrNull(id) && guild.channels.cache.get(id);
      if (!ch || !ch.isTextBased()) throw new HttpError(400, "Choisis un salon valide.");
      return ch;
    };
    var dataUrl = (buf) => `data:image/png;base64,${Buffer.from(buf).toString("base64")}`;
    async function action(guild, body) {
      const cfg = db.get(guild.id);
      const bot = guild.client.user;
      const type = body.type;
      switch (type) {
        case "banner-preview": {
          const b = { ...cfg.brand, ...body.brand || {} };
          const logo = isUrl(b.logo) && b.logo || guild.iconURL({ extension: "png", size: 256 });
          const buf = await makeBanner({ title: str(body.title, 80) || `Bienvenue chez ${b.name}`, subtitle: str(body.subtitle, 120) || b.slogan || "", kicker: b.name, logo, background: isUrl(b.banner) ? b.banner : null, theme: b.theme });
          return { image: dataUrl(buf) };
        }
        case "welcome-preview": {
          const w = { ...cfg.welcome, ...body.welcome || {} };
          const owner = await guild.fetchOwner().catch(() => null);
          const member = owner || guild.members.me;
          const buf = await makeCard(member, { background: isUrl(w.background) && w.background || cfg.brand.banner, title: fill(w.cardTitle, member), subtitle: fill(w.cardSubtitle, member), brandName: cfg.brand.name, theme: cfg.brand.theme });
          return { image: dataUrl(buf) };
        }
        case "ticket-panel": {
          const ch = textChannel(guild, body.channelId);
          if (!cfg.tickets.categories.length) throw new HttpError(400, "Ajoute d'abord au moins un type de ticket.");
          const { buildPanel } = require_tickets();
          const msg = await ch.send(await buildPanel(guild, { title: str(body.title, 256) || null, description: str(body.description, 2e3) || null, image: isUrl(body.image) ? body.image : null }));
          return { message: `Panneau de tickets publi\xE9 dans #${ch.name}`, url: msg.url };
        }
        case "ticket-close": {
          const ch = idOrNull(body.channelId) && guild.channels.cache.get(body.channelId);
          if (!ch || !cfg.tickets.open[ch.id]) {
            delete cfg.tickets.open[body.channelId];
            db.save();
            return { message: "Ticket d\xE9j\xE0 ferm\xE9." };
          }
          const { closeTicket } = require_tickets();
          await closeTicket(ch, bot);
          return { message: `Ticket #${ch.name} ferm\xE9 (copie archiv\xE9e).` };
        }
        case "menu-publish": {
          const ch = textChannel(guild, body.channelId);
          const items = Q.menus(guild.id);
          if (!items.length) throw new HttpError(400, "La carte est vide.");
          const b = brand(guild);
          const titre = str(body.title, 60) || "La carte";
          const banner = await bannerFor(guild, { title: titre, subtitle: b.slogan || `Les sp\xE9cialit\xE9s ${b.name}`, custom: isUrl(body.image) ? body.image : null });
          const groups = /* @__PURE__ */ new Map();
          for (const it of items) {
            if (!groups.has(it.category)) groups.set(it.category, []);
            groups.get(it.category).push(it);
          }
          const e = branded(guild, "Carte").setTitle(`${b.emoji ?? "\u{1F37D}\uFE0F"} ${titre} \u2014 ${b.name}`).setDescription(str(body.description, 2e3) || "Commandes et livraisons : ouvre un ticket ou passe nous voir sur place !");
          for (const [cat, list] of [...groups].slice(0, 25))
            e.addFields({ name: cat, value: list.map((x) => `**${x.name}** \u2027 \`${money(x.price)}\`${x.description ? `
> ${x.description}` : ""}`).join("\n").slice(0, 1024) });
          if (banner.url) e.setImage(banner.url);
          const msg = await ch.send({ embeds: [e], files: banner.files });
          return { message: `Carte publi\xE9e dans #${ch.name}`, url: msg.url };
        }
        case "quota-add": {
          const uid = idOrNull(body.userId);
          const amount = numOr(body.amount, 0);
          if (!uid || !amount) throw new HttpError(400, "Membre ou quantit\xE9 invalide.");
          const total = Q.add(guild.id, uid, amount, bot.id, str(body.note, 150) || "via le site", body.by ? { site: String(body.by).slice(0, 40) } : {});
          D.refresh(guild, uid);
          await log(guild, branded(guild, "Quotas").setDescription(`\u{1F4B0} Site de gestion : ${amount > 0 ? "+" : ""}${Q.unit(guild.id, amount)} pour <@${uid}> \u2192 ${Q.unit(guild.id, total)}`));
          return { message: `${amount > 0 ? "+" : ""}${Q.unit(guild.id, amount)} \u2192 total ${Q.unit(guild.id, total)}` };
        }
        case "quota-set": {
          const uid = idOrNull(body.userId);
          const value = numOr(body.value, NaN);
          if (!uid || !Number.isFinite(value) || value < 0) throw new HttpError(400, "Valeur invalide.");
          const diff = value - Q.doneOf(guild.id, uid);
          if (diff) Q.add(guild.id, uid, diff, bot.id, "correction du total via le site", body.by ? { site: String(body.by).slice(0, 40) } : {});
          D.refresh(guild, uid);
          return { message: `Total fix\xE9 \xE0 ${Q.unit(guild.id, value)}` };
        }
        case "quota-reset": {
          const Paie = require_paie();
          const q = cfg.quota;
          const slips = await Paie.runPayroll(guild, bot.id);
          const rows = Q.ranking(guild.id).map(([uid], n) => `**${n + 1}.** <@${uid}> \u2014 ${Q.unit(guild.id, Q.doneOf(guild.id, uid))} / ${Q.unit(guild.id, Q.goalOf(guild.id, uid))}`);
          const total = Object.values(q.done).reduce((x, y) => x + y, 0);
          const payTotal = slips.reduce((x, y) => x + y.total, 0);
          const id = cfg.company.serviceChannel || cfg.logs.channel;
          const chan = id && guild.channels.cache.get(id);
          if (chan)
            await chan.send({ embeds: [branded(guild, "Quotas").setTitle(`\u{1F4CB} Bilan \u2014 ${q.name}`).setDescription(((rows.join("\n") || "*vide*") + `

\u{1F4B0} **Chiffre total : ${Q.unit(guild.id, total)}**
\u{1F4C4} **Fiches de paie :** ${slips.length} \u2014 **${require_paie().money(guild.id, payTotal)}**`).slice(0, 4e3))] }).catch(() => {
            });
          Object.assign(q, { done: {}, sales: {}, salesAmount: {}, free: {}, history: {}, weekStart: Date.now() });
          cfg.service.totals = {};
          for (const k of Object.keys(cfg.service.active)) cfg.service.active[k] = Date.now();
          db.save();
          D.refresh(guild, ...Object.keys(cfg.dossiers.list));
          return { message: `${slips.length} fiche(s) de paie cr\xE9\xE9e(s) (${require_paie().money(guild.id, payTotal)}), quotas et heures remis \xE0 z\xE9ro.` };
        }
        case "service-stop": {
          const uid = idOrNull(body.userId);
          const s = cfg.service;
          if (!uid || !s.active[uid]) throw new HttpError(400, "Ce membre n'est pas en service.");
          const dur = Date.now() - s.active[uid];
          s.totals[uid] = (s.totals[uid] || 0) + dur;
          delete s.active[uid];
          db.save();
          D.refresh(guild, uid);
          return { message: "Service termin\xE9." };
        }
        case "service-set": {
          const uid = idOrNull(body.userId);
          const h = numOr(body.hours, NaN);
          if (!uid || !Number.isFinite(h) || h < 0) throw new HttpError(400, "Nombre d'heures invalide.");
          cfg.service.totals[uid] = Math.round(h * 36e5);
          db.save();
          D.refresh(guild, uid);
          return { message: "Heures corrig\xE9es." };
        }
        case "service-reset": {
          const s = cfg.service;
          const id = cfg.company.serviceChannel || cfg.logs.channel;
          const chan = id && guild.channels.cache.get(id);
          const fmt = (ms) => `${Math.floor(ms / 36e5)} h ${String(Math.floor(ms % 36e5 / 6e4)).padStart(2, "0")}`;
          const rows = Object.entries(s.totals).sort((a, b) => b[1] - a[1]).map(([u, ms]) => `<@${u}> \u2014 ${fmt(ms)}`);
          if (chan) await chan.send({ embeds: [branded(guild, "Service").setTitle("\u{1F4CA} Bilan des heures").setDescription(rows.join("\n").slice(0, 4e3) || "*vide*")] }).catch(() => {
          });
          s.totals = {};
          for (const k of Object.keys(s.active)) s.active[k] = Date.now();
          db.save();
          return { message: "Heures remises \xE0 z\xE9ro (bilan post\xE9)." };
        }
        case "service-panel": {
          const ch = textChannel(guild, body.channelId);
          const msg = await ch.send(await require_service().buildServicePanel(guild));
          return { message: `Pointeuse publi\xE9e dans #${ch.name}`, url: msg.url };
        }
        case "recruit-panel": {
          const ch = textChannel(guild, body.channelId);
          const msg = await ch.send(await require_recrutement().buildRecruitPanel(guild, { postes: str(body.postes, 300) || null, description: str(body.description, 2e3) || null, image: isUrl(body.image) ? body.image : null }));
          return { message: `Panneau de recrutement publi\xE9 dans #${ch.name}`, url: msg.url };
        }
        case "annonce": {
          const ch = textChannel(guild, body.channelId);
          const { STYLES } = require_annonce();
          const s = STYLES[body.style] || STYLES.info;
          const titre = str(body.title, 256);
          const contenu = str(body.content, 4e3);
          if (!titre || !contenu) throw new HttpError(400, "Titre et contenu obligatoires.");
          const b = brand(guild);
          const e = branded(guild, `${s.emoji} ${s.label}`).setTitle(titre).setDescription(contenu);
          if (str(body.signature)) e.setFooter({ text: `\u2014 ${str(body.signature, 100)} \u2022 ${b.name}`, iconURL: b.logoUrl ?? void 0 });
          let files = [];
          if (isUrl(body.image)) e.setImage(body.image.trim());
          else if (body.banner !== false && body.banner !== "false") {
            const bn = await bannerFor(guild, { title: titre, subtitle: str(body.subtitle, 90), kicker: `${b.name} \u2022 ${s.label}` });
            files = bn.files;
            if (bn.url) e.setImage(bn.url);
          }
          if (isUrl(body.thumb)) e.setThumbnail(body.thumb.trim());
          const roles = ids(body.roles, 10);
          const everyone = bool(body.everyone);
          const mentions = [everyone ? "@everyone" : null, ...roles.map((r) => `<@&${r}>`)].filter(Boolean).join(" ");
          const components = str(body.btnText) && isUrl(body.btnUrl) ? [new ActionRowBuilder().addComponents(new ButtonBuilder().setLabel(str(body.btnText, 80)).setURL(body.btnUrl.trim()).setStyle(ButtonStyle.Link))] : [];
          const msg = await ch.send({ content: mentions || void 0, embeds: [e], files, components, allowedMentions: { parse: everyone ? ["everyone"] : [], roles } });
          if (bool(body.reactions)) {
            await msg.react("\u2705").catch(() => {
            });
            await msg.react("\u274C").catch(() => {
            });
          }
          await log(guild, base(guild).setDescription(`\u{1F4E2} Annonce publi\xE9e depuis le site dans ${ch} : [voir](${msg.url})`));
          return { message: `Annonce publi\xE9e dans #${ch.name}`, url: msg.url };
        }
        case "ouverture": {
          const { STATES } = require_ouverture();
          const st = STATES[body.statut];
          if (!st) throw new HttpError(400, "Choisis un statut.");
          const ch = idOrNull(body.channelId) ? textChannel(guild, body.channelId) : cfg.company.statusChannel && guild.channels.cache.get(cfg.company.statusChannel);
          if (!ch) throw new HttpError(400, "Choisis un salon (ou d\xE9finis le salon Ouverture).");
          const b = brand(guild);
          const lieu = str(body.lieu, 100);
          const horaires = str(body.horaires, 100);
          const banner = await bannerFor(guild, { title: `${b.name} ${st.title}`, subtitle: [lieu, horaires].filter(Boolean).join(" \u2022 ") || st.text });
          const e = branded(guild, "Statut").setTitle(`${st.emoji} ${b.name} ${st.title}`).setDescription(str(body.message, 1500) || st.text);
          if (lieu) e.addFields({ name: "\u{1F4CD} Lieu", value: lieu, inline: true });
          if (horaires) e.addFields({ name: "\u{1F552} Horaires", value: horaires, inline: true });
          if (banner.url) e.setImage(banner.url);
          const ping = bool(body.ping) && cfg.company.clientRole;
          const msg = await ch.send({ content: ping ? `<@&${cfg.company.clientRole}>` : void 0, embeds: [e], files: banner.files, allowedMentions: { roles: ping ? [cfg.company.clientRole] : [] } });
          return { message: `Statut publi\xE9 dans #${ch.name}`, url: msg.url };
        }
        case "rolemenu": {
          const ch = textChannel(guild, body.channelId);
          const top = guild.members.me.roles.highest.position;
          const roles = ids(body.roles, 10).map((r) => guild.roles.cache.get(r)).filter(Boolean);
          if (!roles.length) throw new HttpError(400, "Choisis au moins un r\xF4le.");
          const bad = roles.filter((r) => r.managed || r.position >= top);
          if (bad.length) throw new HttpError(400, `Le bot ne peut pas donner : ${bad.map((r) => r.name).join(", ")}`);
          const titre = str(body.title, 256) || "Choisis tes r\xF4les";
          const e = branded(guild, "R\xF4les").setTitle(titre).setDescription((str(body.description, 2e3) || "Clique sur un bouton pour **obtenir** ou **retirer** le r\xF4le.") + "\n\n" + roles.map((r) => `\u{1F539} ${r}`).join("\n"));
          const bn = await bannerFor(guild, { title: titre, subtitle: "Clique sur les boutons pour choisir tes r\xF4les", custom: isUrl(body.image) ? body.image : null });
          if (bn.url) e.setImage(bn.url);
          const rows = [];
          for (let k = 0; k < roles.length; k += 5)
            rows.push(new ActionRowBuilder().addComponents(roles.slice(k, k + 5).map((r) => new ButtonBuilder().setCustomId(`rm:${r.id}`).setLabel(r.name.slice(0, 80)).setStyle(ButtonStyle.Primary))));
          const msg = await ch.send({ embeds: [e], files: bn.files, components: rows });
          return { message: `Menu de r\xF4les publi\xE9 dans #${ch.name}`, url: msg.url };
        }
        case "laundry-panel": {
          const ch = textChannel(guild, body.channelId);
          cfg.laundry.channel = ch.id;
          db.save();
          const msg = await ch.send(await require_blanchiment().buildLaundryPanel(guild));
          return { message: `Panneau de blanchiment publi\xE9 dans #${ch.name}`, url: msg.url };
        }
        case "ticket-messages": {
          const ch = idOrNull(body.channelId) && guild.channels.cache.get(body.channelId);
          const t = ch && cfg.tickets.open[ch.id];
          if (!t) throw new HttpError(404, "Ce ticket est ferm\xE9.");
          const msgs = await ch.messages.fetch({ limit: 60 });
          return {
            ticket: { ...t, channelId: ch.id, name: ch.name },
            messages: [...msgs.values()].reverse().map((m) => ({
              id: m.id,
              at: m.createdTimestamp,
              author: { id: m.author?.id, name: m.member?.displayName || m.author?.globalName || m.author?.username || "?", avatar: m.author?.displayAvatarURL({ size: 64, extension: "png" }) || null, bot: !!m.author?.bot },
              content: m.cleanContent ?? m.content ?? "",
              embeds: (m.embeds || []).map((e) => ({ title: e.title || null, description: e.description || null, author: e.author?.name || null, footer: e.footer?.text || null, fields: (e.fields || []).map((f) => ({ name: f.name, value: f.value })), image: e.image?.url || null })),
              attachments: [...(m.attachments?.values() || [])].map((a) => ({ url: a.url, name: a.name, image: (a.contentType || "").startsWith("image/") || /\.(png|jpe?g|gif|webp)$/i.test(a.name || "") }))
            }))
          };
        }
        case "ticket-reply": {
          const ch = idOrNull(body.channelId) && guild.channels.cache.get(body.channelId);
          const t = ch && cfg.tickets.open[ch.id];
          if (!t) throw new HttpError(404, "Ce ticket est ferm\xE9.");
          const text = str(body.text, 4e3).trim();
          if (!text) throw new HttpError(400, "\xC9cris un message.");
          const b = brand(guild);
          const sig = str(body.signature, 60).trim();
          const e = branded(guild, "\u{1F4AC} R\xE9ponse de l'\xE9quipe").setDescription(text).setFooter({ text: sig ? `${sig} • ${b.name}` : `L'\xE9quipe ${b.name}`, iconURL: b.logoUrl ?? void 0 });
          const ping = bool(body.ping);
          const msg = await ch.send({ content: ping ? `<@${t.userId}>` : void 0, embeds: [e], allowedMentions: { users: ping ? [t.userId] : [] } });
          return { message: "R\xE9ponse envoy\xE9e.", url: msg.url };
        }
        case "dossier-create": {
          const uid = idOrNull(body.userId);
          const nom = str(body.nom, 60).trim();
          if (!uid || !nom) throw new HttpError(400, "Choisis le membre et indique son nom RP.");
          const old = cfg.dossiers.list[uid];
          if (old && guild.channels.cache.has(old.channelId)) throw new HttpError(400, "Ce membre a d\xE9j\xE0 un dossier.");
          const user = await guild.client.users.fetch(uid).catch(() => null);
          if (!user) throw new HttpError(404, "Membre introuvable.");
          const channel = await D.createDossier(guild, user, { nom, infos: str(body.infos, 80).trim() || null, status: "employe" });
          const role = cfg.company.employeeRole;
          if (role) await (await guild.members.fetch(uid).catch(() => null))?.roles.add(role).catch(() => {
          });
          await channel.send({
            content: `<@${uid}>`,
            embeds: [branded(guild, "Dossier").setDescription("\u{1F4C1} Voici **ton dossier employ\xE9**.\n\n\u{1F4F8} Envoie ici une **photo de ta carte d'identit\xE9 RP**.\n\u{1F4C4} Tes fiches de paie arriveront ici chaque semaine, et ta fiche \xE9pingl\xE9e affiche ton quota.")],
            allowedMentions: { users: [uid] }
          });
          return { message: `Dossier cr\xE9\xE9 : #${channel.name}` };
        }
        case "dossier-photo": {
          const uid = idOrNull(body.userId);
          const d = uid && cfg.dossiers.list[uid];
          if (d?.idPending && !d.hasId) {
            const { buf } = await require_grades().pendingBuffer(guild, uid);
            if (!buf) throw new HttpError(404, "Photo en attente introuvable.");
            return { image: dataUrl(buf) };
          }
          if (!d?.hasId) throw new HttpError(404, "Pas de carte d'identit\xE9 sur ce dossier.");
          const ch = guild.channels.cache.get(d.channelId);
          const msg = ch && d.ficheId ? await ch.messages.fetch(d.ficheId).catch(() => null) : null;
          const url = msg?.attachments?.first()?.url || msg?.embeds?.[0]?.image?.url;
          if (!url) throw new HttpError(404, "Photo introuvable sur Discord.");
          const res = await fetch(url);
          if (!res.ok) throw new HttpError(502, "Impossible de t\xE9l\xE9charger la photo.");
          const type = res.headers.get("content-type") || "image/png";
          return { image: `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}` };
        }
        case "dossier-reask": {
          const uid = idOrNull(body.userId);
          const d = uid && cfg.dossiers.list[uid];
          if (!d) throw new HttpError(404, "Dossier introuvable.");
          d.hasId = false;
          db.save();
          const ch = guild.channels.cache.get(d.channelId);
          const msg = d.ficheId && ch ? await ch.messages.fetch(d.ficheId).catch(() => null) : null;
          if (msg) await msg.edit({ attachments: [] }).catch(() => {
          });
          await D.updateFiche(guild, uid);
          if (ch) await ch.send({ content: `<@${uid}>`, embeds: [branded(guild).setDescription("\u{1F4F8} Merci de renvoyer une **photo de ta carte d'identit\xE9 RP** dans ce salon.")], allowedMentions: { users: [uid] } });
          return { message: "Nouvelle photo demand\xE9e dans le dossier." };
        }
        case "dossier-depart": {
          const uid = idOrNull(body.userId);
          const d = uid && cfg.dossiers.list[uid];
          if (!d) throw new HttpError(404, "Dossier introuvable.");
          const raison = str(body.raison, 200).trim();
          const fired = await require_grades().fire(guild, uid, `Renvoi depuis le site${body.by ? ` (${String(body.by).slice(0, 40)})` : ""}`, { raison: str(body.raison, 200).trim() });
          d.status = "parti";
          d.leftAt = Date.now();
          d.leftReason = raison || null;
          db.save();
          const ch = guild.channels.cache.get(d.channelId);
          if (ch) {
            await ch.permissionOverwrites.delete(uid).catch(() => {
            });
            await ch.setName(`\u{1F6AA}・${(d.nom || "employe").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`).catch(() => {
            });
            await ch.send({ embeds: [branded(guild, "Dossier").setDescription(`\u{1F6AA} <@${uid}> a quitt\xE9 l'entreprise (depuis le site de gestion).${raison ? `\n**Raison :** ${raison}` : ""}\nLe dossier est conserv\xE9 pour le staff.`)] });
            await require_rh3().archiveDossier(guild, uid);
          }
          await D.updateFiche(guild, uid);
          return { message: `Employ\xE9 retir\xE9 de l'\xE9quipe : ${require_grades().fireTxt(fired)} Dossier conserv\xE9.` };
        }
        case "pay-preview": {
          const G = require_grades();
          const w = G.computeWeek(guild);
          return { week: { ...w, period: G.periodTxt(w) } };
        }
        case "payslip-preview": {
          const G = require_grades();
          const w = G.computeWeek(guild);
          const row = w.rows.find((r) => r.userId === body.userId) || w.rows[0];
          if (!row) throw new HttpError(400, "Aucun employ\xE9 \xE0 payer cette semaine.");
          const promo = w.proposals.find((x) => x.userId === row.userId) || null;
          const buf = await G.renderPayslip(guild, G.finish(row, body.extras || {}, promo), G.periodTxt(w), (cfg.pay.counter || 0) + 1);
          if (!buf) throw new HttpError(500, "Module d'images indisponible (@napi-rs/canvas).");
          return { image: dataUrl(buf) };
        }
        case "pay-send": {
          const Paie = require_paie();
          const extras = {};
          for (const [k, x] of Object.entries(body.extras || {})) if (idOrNull(k)) extras[k] = { prime: numOr(x?.prime, 0), primeNote: str(x?.primeNote, 150).trim() || null, retenue: numOr(x?.retenue, 0), retenueNote: str(x?.retenueNote, 150).trim() || null };
          const promotions = (Array.isArray(body.promotions) ? body.promotions : []).map((x) => ({ userId: idOrNull(x?.userId), accepted: x?.accepted !== false, reason: str(x?.reason, 150).trim() || null })).filter((x) => x.userId);
          const r = await Paie.closeWeek(guild, bot.id, { reset: body.reset !== false, extras, promotions });
          return { message: `${r.slips.length} fiche(s) de paie envoy\xE9e(s) \u2014 total ${Paie.money(guild.id, r.payTotal)}${body.reset !== false ? " \xB7 nouvelle semaine" : ""}.` };
        }
        case "dossier-grade": {
          const uid = idOrNull(body.userId);
          if (!uid) throw new HttpError(400, "Membre invalide.");
          try {
            const r = await require_rh3().promote(guild, uid, str(body.grade, 40), body.by ? `${String(body.by).slice(0, 40)} (site)` : "le site", str(body.motif, 200).trim() || null);
            return { message: `Grade : ${r.from.name} \u2192 ${r.to.name}` };
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
        }
        case "warn-add": {
          const uid = idOrNull(body.userId);
          const reason = str(body.reason, 300).trim();
          if (!uid || !reason) throw new HttpError(400, "Choisis l'employ\xE9 et indique la raison.");
          const lvl = await require_rh3().addWarn(guild, uid, reason, body.by ? `${String(body.by).slice(0, 40)} (site)` : null);
          return { message: `Avertissement ${lvl}/3 donn\xE9.` };
        }
        case "warn-remove": {
          const uid = idOrNull(body.userId);
          try {
            const r = await require_rh3().removeWarn(guild, uid, body.index);
            return { message: `Avertissement retir\xE9. Il en reste ${r.level}.` };
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
        }
        case "warn-edit": {
          const uid = idOrNull(body.userId);
          const l = require_rh3().W(guild.id).list[uid] || [];
          const x = l[Number(body.index)];
          const reason = str(body.reason, 300).trim();
          if (!x || !reason) throw new HttpError(400, "Avertissement ou raison invalide.");
          x.reason = reason;
          db.save();
          D.refresh(guild, uid);
          return { message: "Raison modifi\xE9e." };
        }
        case "invoice-create": {
          const lines = Array.isArray(body.lines) ? body.lines.slice(0, 25).map((l) => ({ item: str(l.item, 60), qty: Number(l.qty), price: l.price })) : [];
          const sellerId = idOrNull(body.sellerId);
          const seller = sellerId && await guild.members.fetch(sellerId).catch(() => null);
          try {
            const { inv } = await require_invoices().create(guild, {
              client: str(body.client, 60),
              clientId: idOrNull(body.clientId),
              lines,
              discount: Number(body.discount) || 0,
              note: str(body.note, 200),
              quota: body.quota === void 0 ? void 0 : bool(body.quota),
              byId: seller?.id || null,
              byName: seller ? seller.displayName : body.by ? `${String(body.by).slice(0, 40)} (site)` : "Site",
              channelId: idOrNull(body.channelId)
            });
            return { message: `Facture ${require_invoices().fmtN(inv.n)} cr\xE9\xE9e : ${inv.total.toLocaleString("fr-BE")} $`, n: inv.n };
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
        }
        case "invoice-paid": {
          try {
            await require_invoices().setPaid(guild, body.n, body.paid !== false, body.by ? `${String(body.by).slice(0, 40)} (site)` : "site");
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
          return { message: body.paid !== false ? "Facture marqu\xE9e pay\xE9e." : "Facture remise \xE0 payer." };
        }
        case "invoice-delete": {
          try {
            const inv = await require_invoices().remove(guild, body.n);
            return { message: `Facture ${require_invoices().fmtN(inv.n)} supprim\xE9e.` };
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
        }
        case "invoice-image": {
          const inv = require_invoices().I(guild.id).list.find((x) => x.n === Number(body.n));
          if (!inv) throw new HttpError(404, "Facture introuvable.");
          const img = await require_invoices().render(guild, inv);
          if (!img) throw new HttpError(500, "Image indisponible (module canvas absent).");
          return { image: "data:image/png;base64," + Buffer.from(img).toString("base64") };
        }
        case "invoice-settings": {
          const v = require_invoices().I(guild.id);
          if (body.channel !== void 0) v.channel = idOrNull(body.channel);
          if (body.quota !== void 0) v.quota = bool(body.quota);
          db.save();
          return { message: "R\xE9glages des factures enregistr\xE9s." };
        }
        case "info-settings": {
          const X = require_infos().X(guild.id);
          const g = body.grille, r = body.radio;
          if (g) {
            if (g.image !== void 0) g.image && !/^https?:\/\//.test(g.image) ? (() => { throw new HttpError(400, "L'image doit \xEAtre un lien https://"); })() : X.grille.image = str(g.image, 400).trim() || null;
            if (g.footer !== void 0) X.grille.footer = str(g.footer, 100).trim() || null;
            if (g.intro !== void 0) X.grille.intro = str(g.intro, 500).trim() || null;
          }
          if (r) {
            if (r.image !== void 0) r.image && !/^https?:\/\//.test(r.image) ? (() => { throw new HttpError(400, "L'image doit \xEAtre un lien https://"); })() : X.radio.image = str(r.image, 400).trim() || null;
            if (r.rules !== void 0) X.radio.rules = str(r.rules, 1e3).trim() || null;
            if (r.pingRole !== void 0) X.radio.pingRole = idOrNull(r.pingRole);
          }
          db.save();
          if (r && Array.isArray(r.freqs)) await require_infos().setFreq(guild, r.freqs, body.by ? `${String(body.by).slice(0, 40)} (site)` : "le site", bool(r.notify));
          const rg = body.reglement;
          if (rg) {
            const R = X.reglement;
            if (rg.image !== void 0) { if (rg.image && !/^https?:\/\//.test(rg.image)) throw new HttpError(400, "L'image doit \xEAtre un lien https://"); R.image = str(rg.image, 400).trim() || null; }
            if (rg.title !== void 0) R.title = str(rg.title, 100).trim() || "R\xE8glement";
            if (rg.intro !== void 0) R.intro = str(rg.intro, 2e3).trim() || null;
            if (rg.footer !== void 0) R.footer = str(rg.footer, 100).trim() || null;
            if (rg.acceptRole !== void 0) R.acceptRole = idOrNull(rg.acceptRole);
            if (Array.isArray(rg.sections)) R.sections = rg.sections.slice(0, 25).map((x) => ({ title: str(x.title, 200).trim(), text: str(x.text, 4e3).replace(/\r/g, "").trim() })).filter((x) => x.title || x.text);
            R.updatedAt = Date.now();
            db.save();
            await require_infos().refresh(guild, "reglement");
          }
          if (g) await require_infos().refresh(guild, "grille");
          if (r) await require_infos().refresh(guild, "radio");
          return { message: "Enregistr\xE9. Les int\xE9grations d\xE9j\xE0 publi\xE9es sont mises \xE0 jour." };
        }
        case "info-publish": {
          const kind = ["radio", "reglement"].includes(body.kind) ? body.kind : "grille";
          try {
            const r = await require_infos().publish(guild, kind, idOrNull(body.channel));
            return { message: `${kind === "radio" ? "Radio" : kind === "reglement" ? "R\xE8glement" : "Grille des salaires"} ${r.edited ? kind === "reglement" ? "mis \xE0 jour" : "mise \xE0 jour" : kind === "reglement" ? "publi\xE9 et \xE9pingl\xE9" : "publi\xE9e"} dans #${r.channel.name}.` };
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
        }
        case "dossier-rehire": {
          const uid = idOrNull(body.userId);
          if (!uid) throw new HttpError(400, "Membre invalide.");
          try {
            const r = await require_rh3().rehire(guild, uid, { grade: str(body.grade, 40) || null, resetWarns: body.resetWarns !== false, by: body.by ? `${String(body.by).slice(0, 40)} (site)` : "le site" });
            return { message: `R\xE9embauch\xE9 au grade ${r.grade.name} \u2014 dossier #${r.channel.name}` };
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
        }
        case "warn-settings": {
          const w = require_rh3().W(guild.id);
          if (Array.isArray(body.roles)) w.roles = [0, 1, 2].map((k) => {
            const id = idOrNull(body.roles[k]);
            return id && guild.roles.cache.has(id) ? id : null;
          });
          if (body.autoQuota !== void 0) w.autoQuota = bool(body.autoQuota);
          if (body.channel !== void 0) w.channel = idOrNull(body.channel);
          if (body.sanctionChannel !== void 0) w.sanctionChannel = idOrNull(body.sanctionChannel);
          db.save();
          return { message: "R\xE9glages des avertissements enregistr\xE9s." };
        }
        case "quota-entry-del": {
          const uid = idOrNull(body.userId);
          const at = Number(body.at);
          const q = cfg.quota;
          const list = q.history[uid] || [];
          const k = list.findIndex((h) => h.at === at);
          if (k < 0) throw new HttpError(404, "Entr\xE9e introuvable (d\xE9j\xE0 supprim\xE9e ?).");
          const [h] = list.splice(k, 1);
          q.done[uid] = Math.max(0, Math.round(((q.done[uid] || 0) - h.amount) * 100) / 100);
          if (h.item && q.sales[uid]) {
            q.sales[uid][h.item] = Math.max(0, (q.sales[uid][h.item] || 0) - (h.qty || 0));
            if (q.salesAmount?.[uid]) q.salesAmount[uid][h.item] = Math.max(0, (q.salesAmount[uid][h.item] || 0) - h.amount);
          } else if (!h.item && q.free) q.free[uid] = Math.max(0, (q.free[uid] || 0) - h.amount);
          db.save();
          D.refresh(guild, uid);
          await log(guild, branded(guild, "Quotas").setDescription(`\u{1F5D1}\uFE0F Site de gestion${body.by ? ` (${String(body.by).slice(0, 40)})` : ""} : entr\xE9e supprim\xE9e pour <@${uid}> (${h.amount > 0 ? "+" : ""}${Q.unit(guild.id, h.amount)}) \u2192 ${Q.unit(guild.id, q.done[uid])}`));
          return { message: `Entr\xE9e supprim\xE9e \u2192 total ${Q.unit(guild.id, q.done[uid])}` };
        }
        case "dossier-id": {
          const uid = idOrNull(body.userId);
          try {
            await require_grades().decideId(guild, uid, bool(body.ok), null);
          } catch (e) {
            throw new HttpError(e.status || 400, e.message);
          }
          return { message: bool(body.ok) ? "Carte d'identit\xE9 valid\xE9e et pos\xE9e sur la fiche." : "Carte refus\xE9e : nouvelle photo demand\xE9e." };
        }
        case "pay-paid": {
          const Paie = require_paie();
          const uid = idOrNull(body.userId);
          const h = uid && (cfg.pay.history[uid] || []).find((x) => String(x.number) === String(body.number));
          if (!h) throw new HttpError(404, "Fiche de paie introuvable.");
          if (h.paid) return { message: "D\xE9j\xE0 pay\xE9e." };
          h.paid = true;
          h.paidBy = null;
          h.paidAt = Date.now();
          db.save();
          const ch = h.channelId && guild.channels.cache.get(h.channelId);
          const msg = ch && h.messageId ? await ch.messages.fetch(h.messageId).catch(() => null) : null;
          await require_grades().paidView(msg, h, uid, body.by ? `${String(body.by).slice(0, 40)} (site)` : "le site");
          D.refresh(guild, uid);
          await log(guild, branded(guild, "Paie").setDescription(`\u{1F4B8} Fiche de paie n\xB0${String(h.number).padStart(4, "0")} de <@${uid}> marqu\xE9e pay\xE9e depuis le site (${require_grades().money(h.total)}).`));
          return { message: `Fiche n\xB0${String(h.number).padStart(4, "0")} marqu\xE9e pay\xE9e.` };
        }
        case "laundry-collect": {
          const B = require_blanchiment();
          const d = cfg.laundry.deposits.find((x) => String(x.id) === String(body.id));
          if (!d) throw new HttpError(404, "D\xE9p\xF4t introuvable.");
          if (d.status === "collected") return { message: "D\xE9j\xE0 r\xE9cup\xE9r\xE9." };
          if (d.readyAt > Date.now()) throw new HttpError(400, "Ce d\xE9p\xF4t n'est pas encore disponible.");
          d.status = "collected";
          d.collectedBy = null;
          d.collectedAt = Date.now();
          db.save();
          const ch = d.channelId && guild.channels.cache.get(d.channelId);
          const msg = ch && d.messageId ? await ch.messages.fetch(d.messageId).catch(() => null) : null;
          if (msg && B.depositEmbed) await msg.edit({ embeds: [B.depositEmbed(guild, d)], components: [B.depositRow(d)] }).catch(() => {
          });
          await log(guild, branded(guild, "Blanchiment").setDescription(`\u{1F4B0} D\xE9p\xF4t n\xB0${String(d.id).padStart(4, "0")} marqu\xE9 r\xE9cup\xE9r\xE9 depuis le site : **${money(d.net)}**`));
          return { message: `D\xE9p\xF4t n\xB0${String(d.id).padStart(4, "0")} marqu\xE9 r\xE9cup\xE9r\xE9.` };
        }
        case "recover": {
          const R = require_recover();
          const r = await R.recover(guild);
          const t = R.txt(r);
          return { message: t ? `R\xE9cup\xE9r\xE9 depuis Discord : ${t}.` : "Rien \xE0 r\xE9cup\xE9rer : tout est d\xE9j\xE0 \xE0 jour.", weekTotals: r.weekTotals };
        }
        case "dossier-edit": {
          const uid = idOrNull(body.userId);
          const d = uid && cfg.dossiers.list[uid];
          if (!d) throw new HttpError(404, "Dossier introuvable.");
          const nom = str(body.nom, 60).trim();
          if (!nom) throw new HttpError(400, "Le nom RP est obligatoire.");
          d.infos = str(body.infos, 80).trim() || null;
          d.dispo = str(body.dispo, 150).trim() || null;
          d.birth = str(body.birth, 30).trim() || null;
          d.idNumber = str(body.idNumber, 40).trim() || null;
          d.notes = str(body.notes, 500).trim() || null;
          db.save();
          const nickErr = await require_rh3().setNick(guild, uid, nom);
          await require_rh3().renameDossier(guild, uid, nom);
          await log(guild, branded(guild, "Dossiers").setDescription(`\u270F\uFE0F Donn\xE9es RP du dossier de <@${uid}> modifi\xE9es depuis le site.`));
          return { message: nickErr ? `Donn\xE9es RP enregistr\xE9es. \u26A0\uFE0F Pseudo Discord non chang\xE9 : ${nickErr}.` : "Donn\xE9es RP enregistr\xE9es (pseudo Discord mis \xE0 jour)." };
        }
        default:
          throw new HttpError(400, `Action inconnue : ${type}`);
      }
    }
    function start(client) {
      const port = Number(process.env.PANEL_PORT || process.env.SERVER_PORT || 3e3);
      const password = process.env.PANEL_PASSWORD || "";
      if (!password) console.warn("\u26A0\uFE0F PANEL_PASSWORD absent du .env : le site de gestion ne pourra pas se connecter.");
      const server = http.createServer(async (req, res) => {
        const send = (status, obj) => {
          res.writeHead(status, {
            "Content-Type": "application/json; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
            "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
            "Cache-Control": "no-store"
          });
          res.end(JSON.stringify(obj));
        };
        if (req.method === "OPTIONS") return send(204, {});
        const url = new URL(req.url, "http://x");
        const path = url.pathname.replace(/\/+$/, "");
        try {
          if (path === "" || path === "/" || path === "/api" || path === "/api/health")
            return send(200, { ok: true, bot: client.user?.tag ?? null, ready: client.isReady() });
          if (path === "/api/login" && req.method === "POST") {
            const ip = req.headers["x-forwarded-for"]?.split(",")[0].trim() || req.socket.remoteAddress;
            const f = fails.get(ip);
            if (f && f.until > Date.now()) throw new HttpError(429, "Trop de tentatives, r\xE9essaie dans quelques minutes.");
            if (!password) throw new HttpError(503, "Le mot de passe du site n'est pas configur\xE9 : ajoute PANEL_PASSWORD=\u2026 dans le fichier .env du bot, puis red\xE9marre-le.");
            const body = await readBody(req);
            const h = (x) => crypto.createHash("sha256").update(String(x)).digest();
            const ok = typeof body.password === "string" && crypto.timingSafeEqual(h(body.password), h(password));
            if (!ok) {
              const n = (f?.n || 0) + 1;
              fails.set(ip, { n, until: n >= 5 ? Date.now() + 5 * 6e4 : 0 });
              throw new HttpError(401, "Mot de passe incorrect.");
            }
            fails.delete(ip);
            const token2 = crypto.randomBytes(32).toString("hex");
            tokens.set(token2, Date.now() + TOKEN_TTL);
            return send(200, { token: token2 });
          }
          const token = auth(req);
          if (path === "/api/logout" && req.method === "POST") {
            tokens.delete(token);
            return send(200, { ok: true });
          }
          if (!client.isReady()) throw new HttpError(503, "Le bot d\xE9marre, r\xE9essaie dans quelques secondes.");
          if (path === "/api/guilds" && req.method === "GET")
            return send(200, { guilds: client.guilds.cache.map((g) => ({ id: g.id, name: g.name, icon: g.iconURL({ size: 64, extension: "png" }) })) });
          const m = path.match(/^\/api\/guild\/(\d+)(\/action)?$/);
          if (m) {
            const guild = client.guilds.cache.get(m[1]);
            if (!guild) throw new HttpError(404, "Serveur introuvable.");
            if (!m[2] && req.method === "GET") return send(200, await guildData(guild));
            if (!m[2] && req.method === "PUT") return send(200, { ok: true, warnings: applyConfig(guild, await readBody(req)) });
            if (m[2] && req.method === "POST") return send(200, await action(guild, await readBody(req)));
          }
          throw new HttpError(404, "Introuvable.");
        } catch (e) {
          if (!(e instanceof HttpError)) console.error("[site]", e);
          const msg = e instanceof HttpError ? e.message : e?.code === 50013 ? "Le bot n'a pas la permission de faire \xE7a sur Discord." : `Erreur : ${e.message}`;
          return send(e.status || 500, { error: msg });
        }
      });
      server.on("error", (e) => {
        if (e.code === "EADDRINUSE") console.error(`\u274C Site de gestion : le port ${port} est d\xE9j\xE0 utilis\xE9. Change PANEL_PORT dans le .env.`);
        else console.error("\u274C Site de gestion :", e.message);
      });
      server.listen(port, "0.0.0.0", () => console.log(`\u{1F310} API du site de gestion sur le port ${port}${password ? "" : " (\u26A0\uFE0F PANEL_PASSWORD manquant)"}`));
      return server;
    }
    module2.exports = { start, applyConfig, action, guildData };
  }
});

// src/web/bridge.js — lien avec le site de gestion via Supabase (comme le site LSR)
//   SUPABASE_URL + SUPABASE_SECRET_KEY dans .env  →  la config est gardée dans Supabase
//   et le site (hébergé à part) envoie ses demandes au bot par la table tartifella_actions.
var require_bridge = __commonJS({
  "src/web/bridge.js"(exports2, module2) {
    var db = require_db();
    var env = (k) => String(process.env[k] || "").trim();
    var enabled = () => !!(env("SUPABASE_URL") && env("SUPABASE_SECRET_KEY"));
    function baseUrl() {
      const raw = env("SUPABASE_URL");
      const ref = raw.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/)?.[1];
      return ref ? `https://${ref}.supabase.co` : /^https?:\/\//.test(raw) ? new URL(raw).origin : `https://${raw.split("/")[0]}`;
    }
    async function sb(path, options = {}) {
      const res = await fetch(`${baseUrl()}/rest/v1/${path}`, {
        ...options,
        headers: { apikey: env("SUPABASE_SECRET_KEY"), "Content-Type": "application/json", ...options.headers }
      });
      if (!res.ok) throw new Error(`Supabase ${res.status} : ${(await res.text()).slice(0, 300)}`);
      const txt = await res.text();
      return txt ? JSON.parse(txt) : null;
    }
    var now = () => (/* @__PURE__ */ new Date()).toISOString();
    var lastErr = 0;
    var warn = (what, e) => {
      if (Date.now() - lastErr > 6e4) {
        lastErr = Date.now();
        console.error(`[supabase] ${what} :`, e.message);
      }
    };

    // ---------- configuration : bot <-> Supabase ----------
    var synced = /* @__PURE__ */ new Map();
    async function push() {
      const rows = [];
      for (const [id, v] of Object.entries(db.all())) {
        const s = JSON.stringify(v);
        if (synced.get(id) !== s) {
          rows.push({ guild_id: id, value: v, updated_at: now() });
          synced.set(id, s);
        }
      }
      if (!rows.length) return;
      try {
        await sb("tartifella_config?on_conflict=guild_id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) });
      } catch (e) {
        for (const r of rows) synced.delete(r.guild_id);
        throw e;
      }
    }
    var chain = Promise.resolve();
    var lastPushError = null;
    var queuePush = () => chain = chain.then(push).then(() => { lastPushError = null; }).catch((e) => {
      lastPushError = { at: Date.now(), message: String(e?.message || e).slice(0, 300) };
      warn("sauvegarde", e);
    });
    async function init() {
      if (!enabled()) {
        console.log("ℹ️  Supabase non configur\xE9 : donn\xE9es gard\xE9es dans data/guilds.json (site de gestion s\xE9par\xE9 d\xE9sactiv\xE9).");
        return;
      }
      db.onSave(queuePush);
      try {
        const rows = await sb("tartifella_config?select=guild_id,value");
        const all = db.all();
        let restored = 0;
        for (const r of rows) {
          // Le fichier du bot (data/guilds.json) passe toujours en premier : Supabase ne sert
          // qu'\xE0 retrouver un serveur absent du fichier (ex. disque effac\xE9 par l'h\xE9bergeur).
          if (all[r.guild_id]) continue;
          all[r.guild_id] = r.value;
          synced.set(r.guild_id, JSON.stringify(r.value));
          restored++;
        }
        console.log(`✅ Supabase connect\xE9${restored ? ` (${restored} serveur(s) restaur\xE9(s) depuis Supabase)` : " (donn\xE9es du bot conserv\xE9es)"}`);
        await queuePush();
      } catch (e) {
        console.error("❌ Supabase injoignable au d\xE9marrage (v\xE9rifie SUPABASE_URL / SUPABASE_SECRET_KEY et supabase.sql). On continue avec data/guilds.json :", e.message);
      }
    }

    // ---------- salons, rôles, membres envoyés au site ----------
    async function snapshot(client, onlyId = null) {
      const panel = require_panel();
      const rows = [];
      for (const g of client.guilds.cache.values()) {
        if (onlyId && g.id !== onlyId) continue;
        try {
          const d = await panel.guildData(g);
          delete d.config;
          d.pushError = lastPushError;
          d.configBytes = Buffer.byteLength(JSON.stringify(db.get(g.id)));
          rows.push({ guild_id: g.id, data: d, updated_at: now() });
        } catch (e) {
          warn(`infos de ${g.name}`, e);
        }
      }
      await queuePush();
      if (rows.length) await sb("tartifella_discord?on_conflict=guild_id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) });
    }

    // ---------- demandes du site ----------
    var busy = false;
    async function poll(client) {
      if (busy) return;
      busy = true;
      try {
        const list = await sb("tartifella_actions?status=eq.pending&select=*&order=created_at.asc&limit=10");
        for (const a of list) {
          const claimed = await sb(`tartifella_actions?id=eq.${a.id}&status=eq.pending`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status: "running" }) });
          if (!claimed?.length) continue;
          let status = "done";
          let result;
          try {
            const guild = client.guilds.cache.get(a.guild_id);
            if (!guild) throw new Error("Le bot n'est pas sur ce serveur.");
            const panel = require_panel();
            if (a.type === "update") {
              result = { warnings: panel.applyConfig(guild, a.payload || {}) };
              if (a.payload?.pay || a.payload?.quota || a.payload?.brand) require_infos().refresh(guild, "grille").catch(() => {});
              await snapshot(client, guild.id).catch((e) => warn("infos", e));
            } else if (a.type === "refresh") {
              synced.delete(guild.id);
              await snapshot(client, guild.id);
              result = { message: "Donn\xE9es actualis\xE9es." };
            } else {
              result = await panel.action(guild, { ...a.payload || {}, type: a.type });
            }
            await queuePush();
          } catch (e) {
            status = "error";
            result = { error: e.code === 50013 ? "Le bot n'a pas la permission d'\xE9crire dans ce salon." : e.message || "Erreur inconnue." };
            if (!e.status) console.error("[site]", a.type, e);
          }
          await sb(`tartifella_actions?id=eq.${a.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ status, result, done_at: now() }) });
        }
      } catch (e) {
        warn("demandes du site", e);
      } finally {
        busy = false;
      }
    }
    async function cleanup() {
      const old = new Date(Date.now() - 36e5).toISOString();
      await sb(`tartifella_actions?created_at=lt.${encodeURIComponent(old)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch((e) => warn("nettoyage", e));
    }
    function start(client) {
      if (!enabled()) return;
      snapshot(client).then(() => console.log("\u{1F310} Site de gestion : connect\xE9 via Supabase")).catch((e) => warn("infos", e));
      setInterval(() => snapshot(client).catch((e) => warn("infos", e)), 6e4);
      setInterval(() => poll(client), 2e3);
      setInterval(cleanup, 6e5);
      client.on("guildCreate", () => snapshot(client).catch(() => {
      }));
    }
    async function saveFile(gid, uid, kind, b64) {
      if (!enabled()) return;
      await sb("tartifella_files?on_conflict=guild_id,user_id,kind", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify([{ guild_id: gid, user_id: uid, kind, data: b64, updated_at: now() }]) });
    }
    async function loadFile(gid, uid, kind) {
      if (!enabled()) return null;
      const rows = await sb(`tartifella_files?guild_id=eq.${gid}&user_id=eq.${uid}&kind=eq.${kind}&select=data`);
      return rows?.[0]?.data || null;
    }
    module2.exports = { init, start, enabled, saveFile, loadFile };
  }
});

// src/utils/recover.js — reconstruit les dossiers, fiches de paie, tickets et dépôts à partir de Discord
// (n'ajoute que ce qui manque : rien d'existant n'est écrasé)
var require_recover = __commonJS({
  "src/utils/recover.js"(exports2, module2) {
    var { ChannelType } = require("discord.js");
    var db = require_db();
    var amount = (s) => {
      const t = String(s || "").replace(/[^\d,.-]/g, "").replace(",", ".");
      const n = Number(t);
      return t && Number.isFinite(n) ? n : 0;
    };
    var field = (e, start) => (e?.fields || []).find((f) => f.name.startsWith(start))?.value || "";
    var stamp = (s) => {
      const m = String(s || "").match(/<t:(\d+)(?::\w)?>/);
      return m ? Number(m[1]) * 1e3 : null;
    };
    async function recent(channel, limit = 300) {
      let all = [];
      let before;
      while (all.length < limit) {
        const batch = await channel.messages.fetch({ limit: 100, before }).catch(() => null);
        if (!batch || !batch.size) break;
        all = all.concat([...batch.values()]);
        before = batch.last().id;
        if (batch.size < 100) break;
      }
      return all;
    }
    async function recover(guild) {
      const cfg = db.get(guild.id);
      const me = guild.client.user.id;
      const report = { dossiers: 0, fiches: 0, tickets: 0, removedTickets: 0, depots: 0, weekTotals: [] };
      const texts = [...guild.channels.cache.values()].filter((c) => c.type === ChannelType.GuildText);
      // --- tickets ouverts ---
      for (const id of Object.keys(cfg.tickets.open)) if (!guild.channels.cache.has(id)) {
        delete cfg.tickets.open[id];
        report.removedTickets++;
      }
      for (const ch of texts) {
        const m = String(ch.topic || "").match(/^Ticket #(\d+) • (.+) • ouvert par .+ \((\d{15,22})\)$/);
        if (!m || cfg.tickets.open[ch.id]) continue;
        const cat = cfg.tickets.categories.find((c) => c.name === m[2]);
        cfg.tickets.open[ch.id] = { userId: m[3], categoryId: cat?.id ?? null, category: m[2], number: Number(m[1]), claimedBy: null, openedAt: ch.createdTimestamp || Date.now() };
        cfg.tickets.counter = Math.max(cfg.tickets.counter || 0, Number(m[1]));
        report.tickets++;
      }
      // --- dossiers employés + fiches de paie ---
      const cat = guild.channels.cache.find((c) => c.type === ChannelType.GuildCategory && c.name === "\u{1F4C1} DOSSIERS EMPLOY\xC9S");
      if (cat && !cfg.dossiers.category) cfg.dossiers.category = cat.id;
      for (const ch of texts) {
        const m = String(ch.topic || "").match(/^Dossier de (.+) \((\d{15,22})\)$/);
        if (!m) continue;
        const uid = m[2];
        let d = cfg.dossiers.list[uid];
        const isNew = !d || !guild.channels.cache.has(d.channelId);
        if (isNew) {
          const status = ch.name.startsWith("\u{1F468}") ? "employe" : ch.name.startsWith("\u{1F6AA}") ? "parti" : "candidat";
          d = cfg.dossiers.list[uid] = { channelId: ch.id, ficheId: null, hasId: false, status, nom: m[1], infos: null, dispo: null, createdAt: ch.createdTimestamp || Date.now(), acceptedAt: null };
          const pins = await ch.messages.fetchPinned().catch(() => null);
          const fiche = pins && [...pins.values()].find((x) => x.author?.id === me && x.embeds?.[0]?.title?.startsWith("\u{1FAAA}"));
          if (fiche) {
            const e = fiche.embeds[0];
            d.ficheId = fiche.id;
            d.hasId = fiche.attachments?.size > 0 || !!e.image?.url;
            const infos = field(e, "\u{1F4DE}");
            if (infos && infos !== "—") d.infos = infos;
            const st = field(e, "\u{1F4CC}");
            if (st.includes("Employ")) d.status = "employe";
            else if (st.includes("quitt")) d.status = "parti";
            else if (st.includes("Refus")) d.status = "refuse";
            d.acceptedAt = stamp(st) || (d.status === "employe" ? d.createdAt : null);
            const q = (e.fields || []).find((f) => f.name.startsWith("\u{1F4B0}"));
            const done = q && amount(String(q.value).match(/\*\*([^*]+)\*\*/)?.[1]);
            if (done) report.weekTotals.push({ userId: uid, nom: d.nom, done });
          }
          report.dossiers++;
        }
        // fiches de paie de ce dossier
        const hist = cfg.pay.history[uid] || (cfg.pay.history[uid] = []);
        const known = new Set(hist.map((h) => h.number));
        for (const msg of await recent(ch)) {
          // fiche d\xE9j\xE0 pay\xE9e : il ne reste qu'une ligne de texte + l'image
          const pc = msg.author?.id === me && !msg.embeds?.length && String(msg.content || "").match(/Fiche de paie n\xB0(\d+)\*\* de <@\d+> \u2014 \*\*([^*]+)\*\*/);
          if (pc && !known.has(Number(pc[1]))) {
            hist.push({ number: Number(pc[1]), week: msg.createdTimestamp, total: amount(pc[2]), done: 0, paid: true, paidAt: msg.editedTimestamp || msg.createdTimestamp, channelId: ch.id, messageId: msg.id, at: msg.createdTimestamp, by: null });
            cfg.pay.counter = Math.max(cfg.pay.counter || 0, Number(pc[1]));
            known.add(Number(pc[1]));
            report.fiches++;
            continue;
          }
          const e = msg.author?.id === me && msg.embeds?.[0];
          const n = e && String(e.title || "").match(/Fiche de paie n°(\d+)/);
          if (!n || known.has(Number(n[1]))) continue;
          const st = field(e, "\u{1F4CC}");
          hist.push({ number: Number(n[1]), week: msg.createdTimestamp, total: amount(field(e, "\u{1F4B5}")), done: amount(String(e.description || "").match(/(?:Chiffre r\xE9alis\xE9|Ventes r\xE9alis\xE9es) :\*\* ([^/]+)\//)?.[1]), paid: st.startsWith("✅"), paidAt: st.startsWith("✅") ? stamp(st) : null, channelId: ch.id, messageId: msg.id, at: msg.createdTimestamp, by: null });
          cfg.pay.counter = Math.max(cfg.pay.counter || 0, Number(n[1]));
          known.add(Number(n[1]));
          report.fiches++;
        }
        hist.sort((a, b) => b.number - a.number);
        cfg.pay.history[uid] = hist.slice(0, 30);
      }
      // --- dépôts de blanchiment ---
      const lchans = texts.filter((c) => c.id === cfg.laundry.channel || /blanch/i.test(c.name));
      const knownD = new Set(cfg.laundry.deposits.map((d) => d.id));
      for (const ch of lchans) {
        for (const msg of await recent(ch)) {
          const e = msg.author?.id === me && msg.embeds?.[0];
          const n = e && String(e.title || "").match(/D\xE9p\xF4t n°(\d+)/);
          if (!n || knownD.has(Number(n[1]))) continue;
          const who = field(e, "\u{1F464}");
          const fee = (e.fields || []).find((f) => f.name.startsWith("\u{1F525}"));
          const st = field(e, "\u{1F4CC}");
          const readyAt = stamp(field(e, "⏰")) || msg.createdTimestamp;
          cfg.laundry.deposits.push({
            id: Number(n[1]),
            userId: who.match(/<@!?(\d+)>/)?.[1] || null,
            client: who.split("\n")[1] || null,
            amount: amount(field(e, "\u{1F4B5}")),
            feePct: amount(fee?.name.match(/\(([\d,.]+)\s*%\)/)?.[1]),
            fee: Math.abs(amount(String(fee?.value || "").split("$")[0])),
            net: amount(field(e, "\u{1F4B0}")),
            at: msg.createdTimestamp,
            readyAt,
            status: st.includes("R\xE9cup\xE9r\xE9") ? "collected" : readyAt <= Date.now() ? "ready" : "pending",
            channelId: ch.id,
            messageId: msg.id
          });
          if (!cfg.laundry.channel) cfg.laundry.channel = ch.id;
          cfg.laundry.counter = Math.max(cfg.laundry.counter || 0, Number(n[1]));
          knownD.add(Number(n[1]));
          report.depots++;
        }
      }
      cfg.laundry.deposits.sort((a, b) => a.id - b.id);
      db.save();
      return report;
    }
    var txt = (r) => [r.dossiers && `${r.dossiers} dossier(s)`, r.fiches && `${r.fiches} fiche(s) de paie`, r.tickets && `${r.tickets} ticket(s) ouvert(s)`, r.depots && `${r.depots} d\xE9p\xF4t(s) de blanchiment`].filter(Boolean).join(", ");
    module2.exports = { recover, txt };
  }
});

// src/utils/grades.js — paie par grade (prix par menu avant / après quota), promotions, fiche de paie en image,
// et validation de la carte d'identité (posée une seule fois sur la fiche du dossier)
var require_grades = __commonJS({
  "src/utils/grades.js"(exports2, module2) {
    var { ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder, time } = require("discord.js");
    var db = require_db();
    var Q = require_quota();
    var { branded, brand, base } = require_embed();
    var { log } = require_logs();
    var canvasLib = null;
    try {
      canvasLib = require("@napi-rs/canvas");
    } catch {
    }
    var FONT = '"Segoe UI", "DejaVu Sans", "Liberation Sans", Arial, sans-serif';
    var money = (n) => `${(Math.round((Number(n) || 0) * 100) / 100).toLocaleString("fr-BE").replace(/\s/g, " ")} $`;
    var nb = (n) => Number(n || 0).toLocaleString("fr-BE").replace(/\s/g, " ");
    var fmtH = (ms) => {
      const m = Math.floor((ms || 0) / 6e4);
      return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
    };
    var day = (t) => new Date(t).toLocaleDateString("fr-BE", { timeZone: "Europe/Brussels" });
    var noEmoji = (s) => String(s ?? "").replace(/[\p{Extended_Pictographic}️‍]/gu, "").replace(/\s+/g, " ").trim();
    var DEFAULT_GRADES = [
      { id: "stagiaire", name: "Stagiaire", priceBefore: 8, priceAfter: 10, roleId: null, promoteAtPct: 200, promoteStreak: 2 },
      { id: "novice", name: "Novice", priceBefore: 10, priceAfter: 12, roleId: null, promoteAtPct: 250, promoteStreak: 3 },
      { id: "experimente", name: "Exp\xE9riment\xE9", priceBefore: 12, priceAfter: 15, roleId: null, promoteAtPct: 0, promoteStreak: 4 },
      { id: "chef", name: "Chef d'\xE9quipe", priceBefore: 15, priceAfter: 18, roleId: null, promoteAtPct: 0, promoteStreak: 0 }
    ];
    function P(gid) {
      const p = db.get(gid).pay;
      if (!Array.isArray(p.grades) || !p.grades.length) p.grades = JSON.parse(JSON.stringify(DEFAULT_GRADES));
      if (!Array.isArray(p.rankPrimes)) p.rankPrimes = [500, 300, 150];
      if (!p.staff || typeof p.staff !== "object") p.staff = {};
      return p;
    }
    var grades = (gid) => P(gid).grades;
    var staffOf = (gid, uid) => P(gid).staff[uid] || (P(gid).staff[uid] = { grade: grades(gid)[0].id, streak: 0 });
    function gradeOf(gid, uid) {
      const list = grades(gid);
      return list.find((g) => g.id === P(gid).staff[uid]?.grade) || list[0];
    }
    var nameOf = (guild, uid) => db.get(guild.id).dossiers.list[uid]?.nom || guild.members.cache.get(uid)?.displayName || `Employ\xE9 ${String(uid).slice(-4)}`;

    // ---------- calcul ----------
    function compute(gid, uid) {
      const cfg = db.get(gid);
      const p = P(gid);
      const q = cfg.quota;
      const g = gradeOf(gid, uid);
      // Le quota compte les ventes 1 par 1 : jusqu'\xE0 l'objectif au premier prix, au-del\xE0 au prix sup\xE9rieur
      const done = Q.doneOf(gid, uid);
      const goal = Q.goalOf(gid, uid);
      const reached = goal > 0 && done >= goal;
      const pieces = Math.max(0, Math.round(done));
      const before = goal > 0 ? Math.min(pieces, Math.floor(goal)) : pieces;
      const after = pieces - before;
      const lines = [];
      const U = q.unit || "ventes";
      const pctMode = Number(g.percent) > 0;
      const salePrice = Math.max(0, Number(p.salePrice) || 0);
      if (pctMode) {
        // Grade payé en pourcentage du prix de vente (ex : patron à 100 %)
        const unitPay = Math.round(salePrice * Number(g.percent)) / 100;
        const salary = Math.round(pieces * unitPay * 100) / 100;
        if (pieces) lines.push({ label: `Ventes × ${pieces}`, ca: pieces * salePrice, pay: salary, how: `${Number(g.percent)} % de ${money(salePrice)} (${g.name})` });
        var pctInfo = { percent: Number(g.percent), salePrice, unitPay, before: pieces, after: 0, salaryBefore: salary, salaryAfter: 0 };
      }
      const salaryBefore = pctMode ? pctInfo.salaryBefore : before * g.priceBefore;
      const salaryAfter = pctMode ? 0 : after * g.priceAfter;
      if (!pctMode && before) lines.push({ label: `Jusqu'au quota \xD7 ${before}`, ca: null, pay: salaryBefore, how: `${money(g.priceBefore)} / ${U} (${g.name})` });
      if (!pctMode && after) lines.push({ label: `Apr\xE8s le quota \xD7 ${after}`, ca: null, pay: salaryAfter, how: `${money(g.priceAfter)} / ${U} (${g.name})` });
      const freePay = 0;
      const bonus = reached && p.bonus > 0 ? p.bonus : 0;
      if (bonus) lines.push({ label: "\u{1F3AF} Prime objectif atteint", ca: null, pay: bonus, how: "prime" });
      // Palier : prime exceptionnelle au-del\xE0 de N ventes dans la semaine (ex : 10 000 ventes -> 100 000 $)
      const tier = p.tier && p.tier.threshold > 0 && p.tier.amount > 0 && pieces >= p.tier.threshold ? Number(p.tier.amount) : 0;
      if (tier) lines.push({ label: `\u{1F3C6} Palier ${Number(p.tier.threshold).toLocaleString("fr-BE")} ventes`, ca: null, pay: tier, how: "prime" });
      const s = cfg.service;
      const ms = (s.totals[uid] || 0) + (s.active[uid] ? Date.now() - s.active[uid] : 0);
      const hourlyPay = 0; // plus de paie \xE0 l'heure
      if (hourlyPay) lines.push({ label: `\u{1F552} Heures de service (${fmtH(ms)})`, ca: null, pay: hourlyPay, how: `${money(p.hourly)} / h` });
      const rank = Q.ranking(gid).filter(([, n]) => n > 0).findIndex(([id]) => id === uid);
      const rankPrime = rank >= 0 && rank < 3 ? Number(p.rankPrimes[rank] || 0) : 0;
      if (rankPrime) lines.push({ label: `\u{1F3C6} Prime de classement (${rank + 1}${rank ? "e" : "er"})`, ca: null, pay: rankPrime, how: "prime" });
      const total = Math.round((salaryBefore + salaryAfter + freePay + bonus + tier + hourlyPay + rankPrime) * 100) / 100;
      return { lines, total, done, goal, reached, ms, weekStart: q.weekStart || Date.now(), grade: g.id, gradeName: g.name, priceBefore: pctMode ? pctInfo.unitPay : g.priceBefore, priceAfter: pctMode ? pctInfo.unitPay : g.priceAfter, percent: pctMode ? pctInfo.percent : 0, salePrice, noQuota: !!g.noQuota, pieces, before: pctMode ? pieces : before, after: pctMode ? 0 : after, salaryBefore, salaryAfter, freePay, bonus, tier, hourlyPay, rank: rank >= 0 ? rank + 1 : null, rankPrime };
    }
    function computeWeek(guild) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const ids = [.../* @__PURE__ */ new Set([...Object.keys(cfg.quota.done), ...Object.keys(cfg.service.totals), ...Object.keys(cfg.service.active)])];
      const rows = ids.map((uid) => ({ userId: uid, name: nameOf(guild, uid), hasDossier: !!guild.channels.cache.get(cfg.dossiers.list[uid]?.channelId), streak: P(gid).staff[uid]?.streak || 0, ...compute(gid, uid) })).filter((r) => r.lines.length || r.done > 0).sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999) || b.total - a.total);
      const list = grades(gid);
      const proposals = [];
      for (const r of rows) {
        const idx = list.findIndex((g2) => g2.id === r.grade);
        const g = list[idx];
        const next = list[idx + 1];
        if (!g || !next || Number(next.percent) > 0 || next.noRank) continue;
        const streakNext = r.reached ? r.streak + 1 : 0;
        let reason = null;
        if (g.promoteAtPct > 0 && r.goal > 0 && r.done >= r.goal * g.promoteAtPct / 100) reason = "production exceptionnelle";
        else if (g.promoteStreak > 0 && streakNext >= g.promoteStreak) reason = `r\xE9gularit\xE9 au quota (${streakNext} semaine${streakNext > 1 ? "s" : ""})`;
        if (reason) proposals.push({ userId: r.userId, name: r.name, from: g.id, fromName: g.name, to: next.id, toName: next.name, reason, done: r.done });
      }
      return { start: cfg.quota.weekStart || null, end: Date.now(), rows, proposals, total: Math.round(rows.reduce((x, r) => x + r.total, 0) * 100) / 100 };
    }
    function finish(row, extras = {}, promotion = null) {
      const prime = Math.max(0, Number(extras.prime) || 0);
      const retenue = Math.max(0, Number(extras.retenue) || 0);
      return { ...row, prime, primeNote: extras.primeNote || null, retenue, retenueNote: extras.retenueNote || null, promotion, total: Math.max(0, Math.round((row.total + prime - retenue) * 100) / 100) };
    }
    var periodTxt = (w) => `${w.start ? day(w.start) : "d\xE9but"} au ${day(w.end || Date.now())}`;

    // ---------- fiche de paie en image ----------
    function rr(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
    function fit(ctx, text, maxW, size, weight = "bold") {
      let s = size;
      do {
        ctx.font = `${weight} ${s}px ${FONT}`;
        s -= 1;
      } while (ctx.measureText(text).width > maxW && s > 10);
    }
    async function renderPayslip(guild, slip, period, number) {
      if (!canvasLib) return null;
      const b = db.get(guild.id).brand;
      const W = 1200;
      const H = 1100;
      const c = canvasLib.createCanvas(W, H);
      const ctx = c.getContext("2d");
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#061033");
      bg.addColorStop(1, "#0b1d4f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(147,197,253,0.05)";
      ctx.lineWidth = 2;
      for (let x = -H; x < W; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.lineTo(x + H, 0);
        ctx.stroke();
      }
      const HH = 270;
      try {
        if (b.theme === "simple") throw 0;
        ctx.drawImage(require_scene().renderScene(W, HH, "banner"), 0, 0);
      } catch {
        const g = ctx.createLinearGradient(0, 0, W, HH);
        g.addColorStop(0, "#060f2b");
        g.addColorStop(1, "#2563eb");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, HH);
      }
      const ov = ctx.createLinearGradient(0, 0, W * 0.6, 0);
      ov.addColorStop(0, "rgba(3,8,28,0.88)");
      ov.addColorStop(1, "rgba(3,8,28,0)");
      ctx.fillStyle = ov;
      ctx.fillRect(0, 0, W, HH);
      const bar = ctx.createLinearGradient(0, 0, W, 0);
      bar.addColorStop(0, "#1d4ed8");
      bar.addColorStop(0.5, "#60a5fa");
      bar.addColorStop(1, "#1d4ed8");
      ctx.fillStyle = bar;
      ctx.fillRect(0, HH - 6, W, 6);
      ctx.fillStyle = "#93c5fd";
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText(`FICHE DE PAIE${number ? ` N\xB0${String(number).padStart(4, "0")}` : ""}  •  CONFIDENTIELLE`, 60, 88);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 14;
      fit(ctx, noEmoji(b.name).toUpperCase(), 560, 76, "900");
      ctx.fillText(noEmoji(b.name).toUpperCase(), 60, 168);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(219,234,254,0.9)";
      fit(ctx, noEmoji(b.slogan || ""), 560, 24, "500");
      ctx.fillText(noEmoji(b.slogan || ""), 60, 210);
      const card = (x, y, w, h, title) => {
        rr(ctx, x, y, w, h, 18);
        ctx.fillStyle = "rgba(15,30,72,0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(96,165,250,0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = `bold 16px ${FONT}`;
        const tw = ctx.measureText(title).width;
        rr(ctx, x + 18, y - 16, tw + 40, 32, 16);
        ctx.fillStyle = "#1d4ed8";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(title, x + 38, y + 6);
      };
      const line = (x, y, w, label, value, o = {}) => {
        ctx.textAlign = "left";
        ctx.font = `500 ${o.size || 21}px ${FONT}`;
        ctx.fillStyle = "#dbeafe";
        ctx.fillText(label, x, y);
        ctx.textAlign = "right";
        ctx.fillStyle = o.color || "#ffffff";
        ctx.font = `bold ${o.size || 21}px ${FONT}`;
        ctx.fillText(value, x + w, y);
        ctx.textAlign = "left";
        if (!o.noRule) {
          ctx.strokeStyle = "rgba(96,165,250,0.15)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y + 13);
          ctx.lineTo(x + w, y + 13);
          ctx.stroke();
        }
      };
      card(50, 310, 680, 170, "INFORMATIONS EMPLOY\xC9");
      line(80, 368, 620, "Nom de l'employ\xE9", noEmoji(slip.name));
      line(80, 410, 620, "Grade", noEmoji(slip.gradeName) + (slip.promotion ? `  →  ${noEmoji(slip.promotion.toName)}` : ""), { color: slip.promotion ? "#86efac" : "#ffffff" });
      line(80, 452, 620, "P\xE9riode", period, { noRule: true });
      card(760, 310, 390, 170, "CLASSEMENT DE LA SEMAINE");
      const rk = slip.rank;
      const medal = rk === 1 ? "#f59e0b" : rk === 2 ? "#cbd5e1" : rk === 3 ? "#d97706" : "#3b82f6";
      ctx.save();
      ctx.shadowColor = medal;
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(850, 400, 48, 0, Math.PI * 2);
      ctx.fillStyle = medal;
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(850, 400, 40, 0, Math.PI * 2);
      ctx.fillStyle = "#0b1d4f";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = `900 ${rk ? 34 : 26}px ${FONT}`;
      ctx.fillText(rk ? `${rk}` : "—", 850, 412);
      ctx.textAlign = "left";
      ctx.fillStyle = "#dbeafe";
      ctx.font = `500 19px ${FONT}`;
      ctx.fillText(rk ? `${rk === 1 ? "1er" : rk + "e"} au classement` : "Non class\xE9", 920, 392);
      ctx.fillText("hebdomadaire", 920, 418);
      card(50, 520, 520, 360, "PERFORMANCE DE LA SEMAINE");
      const UN = db.get(guild.id).quota.unit || "ventes";
      const Ucap = noEmoji(UN).charAt(0).toUpperCase() + noEmoji(UN).slice(1);
      line(80, 580, 460, `${Ucap} vendu(e)s`, nb(slip.done));
      line(80, 622, 460, "Objectif (quota)", nb(slip.goal));
      line(80, 664, 460, "Quota atteint", slip.reached ? "Oui" : "Non", { color: slip.reached ? "#86efac" : "#fca5a5" });
      line(80, 706, 460, "Au-del\xE0 du quota", nb(slip.after));
      { const wl = (db.get(guild.id).warns?.list?.[slip.userId] || []).length; line(80, 748, 460, "Avertissements", `${wl}/3`, { color: wl ? "#fca5a5" : "#86efac" }); }
      const pct = slip.goal ? Math.min(1, slip.done / slip.goal) : 1;
      rr(ctx, 80, 786, 460, 18, 9);
      ctx.fillStyle = "#1a2752";
      ctx.fill();
      rr(ctx, 80, 786, Math.max(18, 460 * pct), 18, 9);
      const pg = ctx.createLinearGradient(80, 0, 540, 0);
      pg.addColorStop(0, slip.reached ? "#16a34a" : "#2563eb");
      pg.addColorStop(1, slip.reached ? "#4ade80" : "#60a5fa");
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.fillStyle = "#bfdbfe";
      ctx.font = `bold 18px ${FONT}`;
      ctx.fillText(`${slip.goal ? Math.round(slip.done / slip.goal * 100) : 100} % du quota`, 80, 842);
      card(600, 520, 550, 360, "D\xC9TAIL DE LA R\xC9MUN\xC9RATION");
      const rows = slip.percent ? [
        ["Prix de vente", money(slip.salePrice)],
        ["Part du grade", `${slip.percent} %`],
        [`Salaire (${nb(slip.before)} vente${slip.before > 1 ? "s" : ""})`, money(slip.salaryBefore)],
        ["Prime de classement", money(slip.rankPrime)]
      ] : [
        ["Prix unitaire (jusqu'au quota)", money(slip.priceBefore)],
        ["Prix unitaire (apr\xE8s quota)", money(slip.priceAfter)],
        [`Salaire jusqu'au quota (${nb(slip.before)})`, money(slip.salaryBefore)],
        [`Salaire au-del\xE0 du quota (${nb(slip.after)})`, money(slip.salaryAfter)],
        ["Prime de classement", money(slip.rankPrime)]
      ];
      if (slip.bonus) rows.push(["Prime objectif atteint", money(slip.bonus)]);
      if (slip.tier) rows.push([`Prime palier (${nb(db.get(guild.id).pay.tier?.threshold)} ventes)`, money(slip.tier)]);
      if (slip.hourlyPay) rows.push(["Heures de service", money(slip.hourlyPay)]);
      rows.push(["Prime exceptionnelle", money(slip.prime)]);
      if (slip.retenue) rows.push(["Retenue", "- " + money(slip.retenue)]);
      const step = Math.min(42, 300 / rows.length);
      let y = 570;
      for (const [l, v] of rows) {
        line(630, y, 490, l, v, { size: rows.length > 7 ? 17 : 19, color: l === "Retenue" ? "#fca5a5" : "#ffffff" });
        y += step;
      }
      rr(ctx, 600, 910, 550, 110, 20);
      const tg = ctx.createLinearGradient(600, 0, 1150, 0);
      tg.addColorStop(0, "#1d4ed8");
      tg.addColorStop(1, "#3b82f6");
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.fillStyle = "#dbeafe";
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText("SALAIRE TOTAL", 630, 952);
      ctx.fillStyle = "#ffffff";
      fit(ctx, money(slip.total), 490, 46, "900");
      ctx.fillText(money(slip.total), 630, 1002);
      rr(ctx, 50, 910, 520, 110, 20);
      ctx.fillStyle = "rgba(15,30,72,0.92)";
      ctx.fill();
      ctx.strokeStyle = "rgba(96,165,250,0.35)";
      ctx.stroke();
      ctx.fillStyle = "#bfdbfe";
      ctx.font = `italic 500 19px ${FONT}`;
      ctx.fillText("Merci pour ton travail et ton implication.", 80, 954);
      ctx.fillText(`La direction de ${noEmoji(b.name)}`, 80, 984);
      ctx.save();
      ctx.translate(522, 965);
      ctx.rotate(-0.25);
      ctx.strokeStyle = "rgba(96,165,250,0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(147,197,253,0.85)";
      ctx.textAlign = "center";
      ctx.font = `900 26px ${FONT}`;
      ctx.fillText(noEmoji(b.name).charAt(0).toUpperCase() || "T", 0, 9);
      ctx.restore();
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(147,197,253,0.6)";
      ctx.font = `14px ${FONT}`;
      ctx.fillText(`Document g\xE9n\xE9r\xE9 automatiquement le ${day(Date.now())}`, 50, 1066);
      ctx.fillStyle = bar;
      ctx.fillRect(0, H - 6, W, 6);
      return c.encode("png");
    }
    function slipEmbed(guild, slip, w, number) {
      const e = branded(guild, "Fiche de paie").setTitle(`\u{1F4C4} Fiche de paie n\xB0${String(number).padStart(4, "0")}`).setDescription(
        `<@${slip.userId}>, merci pour ton travail et ta contribution \xE0 **${brand(guild).name}**.
**Employ\xE9 :** <@${slip.userId}> — ${slip.name} \xB7 **${slip.gradeName}**
**P\xE9riode :** du ${periodTxt(w)}
**Ventes r\xE9alis\xE9es :** ${Q.unit(guild.id, slip.done)} / ${Q.unit(guild.id, slip.goal)} ${slip.reached ? "✅" : `(${Q.pct(slip.done, slip.goal)} %)`}`
      );
      if (slip.promotion) e.addFields({ name: "D\xE9cision RH \xB7 Promotion", value: `**${slip.promotion.fromName} → ${slip.promotion.toName}**
Motif : ${slip.promotion.reason}.` });
      if (slip.primeNote) e.addFields({ name: "Prime exceptionnelle", value: `${money(slip.prime)} — ${slip.primeNote}` });
      if (slip.retenueNote) e.addFields({ name: "Retenue", value: `${money(slip.retenue)} — ${slip.retenueNote}` });
      e.addFields({ name: "\u{1F4B5} Total \xE0 payer", value: `**${money(slip.total)}**` }, { name: "\u{1F4CC} Statut", value: "⏳ \xC0 payer" });
      return e;
    }
    async function runPayroll(guild, by, opts = {}) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const p = P(gid);
      const w = computeWeek(guild);
      const extras = opts.extras || {};
      await require_rh3().autoQuotaWarns(guild).catch((e) => console.error("[avertissements]", e.message));
      const accepted = /* @__PURE__ */ new Map();
      if (Array.isArray(opts.promotions)) {
        for (const pr of w.proposals) {
          const ch = opts.promotions.find((x) => x.userId === pr.userId);
          if (!ch || ch.accepted === false) continue;
          accepted.set(pr.userId, { ...pr, reason: String(ch?.reason || pr.reason).slice(0, 150) });
        }
      }
      const list = grades(gid);
      const results = [];
      for (const row of w.rows) {
        const st = staffOf(gid, row.userId);
        const promo = accepted.get(row.userId) || null;
        const slip = finish(row, extras[row.userId] || {}, promo);
        st.streak = row.reached ? (st.streak || 0) + 1 : 0;
        if (promo) {
          st.grade = promo.to;
          st.streak = 0;
          const from = list.find((g) => g.id === promo.from);
          const to = list.find((g) => g.id === promo.to);
          const m = await guild.members.fetch(row.userId).catch(() => null);
          if (m) {
            if (from?.roleId) await m.roles.remove(from.roleId, "Promotion").catch(() => {
            });
            if (to?.roleId) await m.roles.add(to.roleId, "Promotion").catch(() => {
            });
          }
        }
        p.counter = (p.counter || 0) + 1;
        const number = p.counter;
        const img = await renderPayslip(guild, slip, periodTxt(w), number).catch((e) => (console.warn("[paie] image :", e.message), null));
        const embed = slipEmbed(guild, slip, w, number);
        const files = img ? [new AttachmentBuilder(img, { name: "fiche-de-paie.png" })] : [];
        if (img) embed.setImage("attachment://fiche-de-paie.png");
        const d = cfg.dossiers.list[row.userId];
        const chan = d && guild.channels.cache.get(d.channelId);
        let msg = null;
        if (chan) msg = await chan.send({ content: `<@${row.userId}> \u{1F4C4} ta fiche de paie de la semaine`, embeds: [embed], files, components: [require_paie().payButton(row.userId, number, false)], allowedMentions: { users: [row.userId] } }).catch(() => null);
        if (!msg) {
          const u = await guild.client.users.fetch(row.userId).catch(() => null);
          await u?.send({ embeds: [embed], files: img ? [new AttachmentBuilder(img, { name: "fiche-de-paie.png" })] : [] }).catch(() => {
          });
        }
        if (!p.history[row.userId]) p.history[row.userId] = [];
        p.history[row.userId].unshift({ number, week: w.start || Date.now(), total: slip.total, done: slip.done, paid: false, channelId: msg?.channelId ?? null, messageId: msg?.id ?? null, at: Date.now(), by, grade: slip.gradeName, pieces: slip.pieces, promotion: promo ? `${promo.fromName} → ${promo.toName}` : null });
        p.history[row.userId] = p.history[row.userId].slice(0, 30);
        results.push({ uid: row.userId, number, total: slip.total, done: slip.done, posted: !!msg });
      }
      const target = [p.bilanChannel, cfg.company.serviceChannel, cfg.logs.channel].map((id) => id && guild.channels.cache.get(id)).find(Boolean);
      if (target && accepted.size)
        await target.send({ embeds: [branded(guild, "RH").setTitle("\u{1F4C8} Bilan hebdomadaire \xB7 promotions").setDescription([...accepted.values()].map((x) => `• <@${x.userId}> — **${x.fromName} → ${x.toName}** \xB7 ${Q.unit(gid, x.done)} \xB7 ${x.reason}`).join("\n").slice(0, 4e3)).addFields({ name: "Semaine", value: periodTxt(w) })] }).catch(() => {
        });
      const refused = new Set((Array.isArray(opts.promotions) ? opts.promotions : []).filter((x) => x.accepted === false).map((x) => x.userId));
      const leftover = w.proposals.filter((x) => !accepted.has(x.userId) && !refused.has(x.userId));
      if (target && leftover.length) await postProposals(guild, target, leftover);
      db.save();
      return results;
    }

    // ---------- propositions de promotion : boutons Promouvoir / Ignorer ----------
    async function postProposals(guild, target, list) {
      const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
      for (let k = 0; k < list.length; k += 5) {
        const part = list.slice(k, k + 5);
        const rows = part.map((x) => new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`dos:promo:${x.userId}:${x.to}`).setLabel(`Promouvoir ${String(x.name || "").slice(0, 30)} \u2192 ${x.toName}`.slice(0, 80)).setEmoji("\u{1F4C8}").setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId(`dos:promono:${x.userId}:${x.to}`).setLabel("Ignorer").setStyle(ButtonStyle.Secondary)
        ));
        await target.send({ embeds: [branded(guild, "RH").setTitle("\u{1F4C8} Promotions propos\xE9es").setDescription(part.map((x) => `\u2022 <@${x.userId}> \u2014 ${x.fromName} \u2192 **${x.toName}** \xB7 ${x.reason}`).join("\n") + "\n\n_Clique sur \xAB Promouvoir \xBB pour valider (r\xF4les, dossier et site mis \xE0 jour), ou valide plus tard avec `/promotion`._")], components: rows, allowedMentions: { parse: [] } }).catch((e) => console.warn("[promotions]", e.message));
      }
    }
    // Fiche pay\xE9e : on enl\xE8ve tout le d\xE9tail, il ne reste que l'image (+ une ligne)
    async function paidView(msg, h, uid, by) {
      if (!msg) return;
      const n = String(h.number).padStart(4, "0");
      await msg.edit({ content: `\u2705 **Fiche de paie n\xB0${n}** de <@${uid}> \u2014 **${money(h.total)}** \u2014 pay\xE9e${by ? ` par ${/^\d+$/.test(by) ? `<@${by}>` : by}` : ""} <t:${Math.floor((h.paidAt || Date.now()) / 1e3)}:f>`, embeds: [], components: [], allowedMentions: { parse: [] } }).catch((e) => console.warn("[paie]", e.message));
    }

    // ---------- carte d'identité : validation ----------
    var ID_FILE = "carte-identite.png";
    function isStaff(member) {
      if (member.permissions.has("ManageGuild")) return true;
      return require_dossier().staffIds(member.guild).some((r) => member.roles.cache.has(r));
    }
    async function onIdPhoto(message) {
      if (!message.guild || message.author?.bot) return false;
      const list = db.get(message.guild.id).dossiers.list;
      const uid = Object.keys(list).find((k) => list[k].channelId === message.channel.id);
      if (!uid || message.author.id !== uid) return false;
      const img = message.attachments.find((a) => (a.contentType || "").startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(a.name || ""));
      if (!img) return false;
      const d = list[uid];
      if (d.hasId) {
        await message.reply({ embeds: [base(message.guild).setDescription("ℹ️ Ta carte d'identit\xE9 est d\xE9j\xE0 valid\xE9e. Demande \xE0 la direction si tu dois la changer.")] }).catch(() => {
        });
        return true;
      }
      let buf;
      try {
        const res = await fetch(img.url);
        buf = Buffer.from(await res.arrayBuffer());
      } catch (e) {
        console.error("[dossier] photo", e.message);
        return true;
      }
      await message.delete().catch(() => {
      });
      if (d.idPendingMsg) {
        const old = await message.channel.messages.fetch(d.idPendingMsg).catch(() => null);
        if (old) await old.delete().catch(() => {
        });
      }
      const rec = db.get(message.guild.id).company.recruiterRole;
      const m = await message.channel.send({
        content: rec ? `<@&${rec}> carte d'identit\xE9 \xE0 valider` : void 0,
        embeds: [branded(message.guild, "Carte d'identit\xE9").setTitle("\u{1FAAA} Carte d'identit\xE9 \xE0 valider").setDescription(`Envoy\xE9e par <@${uid}> ${time(/* @__PURE__ */ new Date(), "R")}.
La direction doit la valider : elle sera alors ajout\xE9e \xE0 la fiche \xE9pingl\xE9e.`).setImage(`attachment://${ID_FILE}`)],
        files: [new AttachmentBuilder(buf, { name: ID_FILE })],
        components: [new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`dos:idok:${uid}`).setLabel("Valider").setEmoji("✅").setStyle(ButtonStyle.Primary),
          new ButtonBuilder().setCustomId(`dos:idno:${uid}`).setLabel("Refuser").setEmoji("✖️").setStyle(ButtonStyle.Secondary)
        )],
        allowedMentions: { roles: rec ? [rec] : [] }
      });
      d.idPending = true;
      d.idPendingMsg = m.id;
      db.save();
      await require_dossier().updateFiche(message.guild, uid);
      return true;
    }
    async function pendingBuffer(guild, uid) {
      const d = db.get(guild.id).dossiers.list[uid];
      const ch = d && guild.channels.cache.get(d.channelId);
      const m = ch && d.idPendingMsg ? await ch.messages.fetch(d.idPendingMsg).catch(() => null) : null;
      // Sur Discord, une image utilisée dans l'embed n'apparaît pas toujours dans les pièces jointes : on prend aussi l'image de l'embed
      const urls = [m?.attachments?.first()?.url, m?.embeds?.[0]?.image?.url, m?.embeds?.[0]?.image?.proxyURL, m?.embeds?.[0]?.data?.image?.url].filter((u) => u && /^https?:/.test(u));
      for (const url of urls) {
        const res = await fetch(url).catch(() => null);
        if (res?.ok) return { m, buf: Buffer.from(await res.arrayBuffer()) };
      }
      return { m, buf: null };
    }
    async function decideId(guild, uid, ok, by) {
      const d = db.get(guild.id).dossiers.list[uid];
      if (!d) throw Object.assign(new Error("Dossier introuvable."), { status: 404 });
      if (!d.idPending) throw Object.assign(new Error("Aucune carte d'identit\xE9 en attente pour ce dossier."), { status: 400 });
      const { m, buf } = await pendingBuffer(guild, uid);
      if (ok && !buf) throw Object.assign(new Error("Photo introuvable : demande au joueur de la renvoyer."), { status: 404 });
      d.idPending = false;
      d.idPendingMsg = null;
      if (ok) {
        d.idBy = by || null;
        d.idAt = Date.now();
        await require_dossier().updateFiche(guild, uid, buf);
      } else {
        d.hasId = false;
        await require_dossier().updateFiche(guild, uid);
      }
      db.save();
      if (m) await m.delete().catch(() => {
      });
      const ch = guild.channels.cache.get(d.channelId);
      if (ch) await ch.send({ content: `<@${uid}>`, embeds: [base(guild).setDescription(ok ? `✅ Ta carte d'identit\xE9 a \xE9t\xE9 **valid\xE9e**${by ? ` par <@${by}>` : ""}. Elle est sur ta fiche \xE9pingl\xE9e.` : "✖️ Ta carte d'identit\xE9 a \xE9t\xE9 **refus\xE9e**. Renvoie une photo bien lisible dans ce salon.")], allowedMentions: { users: [uid] } }).catch(() => {
      });
      await log(guild, branded(guild, "Dossiers").setDescription(`\u{1FAAA} Carte d'identit\xE9 de <@${uid}> ${ok ? "valid\xE9e" : "refus\xE9e"}${by ? ` par <@${by}>` : " depuis le site"}.`));
      return d;
    }
    async function handleComponent(i) {
      const [, action, uid, extra] = i.customId.split(":");
      const { reply, err, ok } = require_embed();
      if (action === "promo" || action === "promono") {
        if (!isStaff(i.member)) return reply(i, err("Seule la direction peut valider une promotion."));
        const { ActionRowBuilder, ButtonBuilder } = require("discord.js");
        let label = "Ignor\xE9e";
        if (action === "promo") {
          try {
            const r = await require_rh3().promote(i.guild, uid, extra, i.user.id, "Proposition valid\xE9e");
            label = `Promu : ${r.to.name}`;
          } catch (e) {
            return reply(i, err(e.message));
          }
        }
        const rows = i.message.components.map((row) => {
          const btns = row.components.map((b) => ButtonBuilder.from(b));
          if (btns.some((b) => String(b.data.custom_id || "").split(":")[2] === uid)) {
            btns[0].setLabel(`${btns[0].data.label.split(" \u2192")[0].replace("Promouvoir ", "")} \u2014 ${label}`.slice(0, 80)).setDisabled(true).setStyle(action === "promo" ? 3 : 2);
            return new ActionRowBuilder().addComponents(btns[0]);
          }
          return new ActionRowBuilder().addComponents(btns);
        });
        return i.update({ components: rows });
      }
      if (action !== "idok" && action !== "idno") return;
      if (!isStaff(i.member)) return reply(i, err("Seule la direction peut valider une carte d'identit\xE9."));
      await i.deferReply({ flags: 64 });
      try {
        await decideId(i.guild, uid, action === "idok", i.user.id);
        return reply(i, ok(action === "idok" ? "Carte valid\xE9e et ajout\xE9e \xE0 la fiche." : "Carte refus\xE9e, nouvelle photo demand\xE9e."));
      } catch (e) {
        return reply(i, err(e.message));
      }
    }
    // ---------- embauche / renvoi : rôles ----------
    var normR = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
    function roleByName(guild, ...names) {
      const want = names.map(normR).filter(Boolean);
      return guild.roles.cache.find((r) => want.includes(normR(r.name))) || null;
    }
    // Candidature acceptée : rôle Tartifella (employés) + rôle du 1er grade (Stagiaire)
    async function hire(guild, uid, member) {
      const cfg = db.get(guild.id);
      member = member || await guild.members.fetch(uid).catch(() => null);
      if (!member) return { added: [], failed: [] };
      const first = grades(guild.id)[0];
      P(guild.id).staff[uid] = { grade: first.id, streak: 0 };
      db.save();
      const want = new Map();
      const emp = cfg.company.employeeRole && guild.roles.cache.get(cfg.company.employeeRole);
      if (emp) want.set(emp.id, emp);
      const tf = roleByName(guild, "Tartifella", brand(guild).name);
      if (tf) want.set(tf.id, tf);
      const gr = (first.roleId && guild.roles.cache.get(first.roleId)) || roleByName(guild, first.name, "Stagiaire");
      if (gr) want.set(gr.id, gr);
      // retire un ancien rôle de grade éventuel
      for (const g of grades(guild.id)) if (g.roleId && g.roleId !== gr?.id && member.roles.cache.has(g.roleId)) await member.roles.remove(g.roleId, "Embauche").catch(() => {});
      const added = [], failed = [];
      for (const r of want.values()) {
        if (member.roles.cache.has(r.id)) { added.push(r); continue; }
        await member.roles.add(r, "Candidature accept\xE9e").then(() => added.push(r)).catch(() => failed.push(r));
      }
      return { added, failed };
    }
    // Renvoi / départ : retire tous les rôles sauf Citoyen
    async function fire(guild, uid, reason, info = {}) {
      const cfg = db.get(guild.id);
      // Message de licenciement dans le salon des d\xE9parts (au-revoir)
      const bye = cfg.goodbye?.channel && guild.channels.cache.get(cfg.goodbye.channel);
      if (bye && info.announce !== false) {
        const d = cfg.dossiers.list[uid];
        const u = await guild.client.users.fetch(uid).catch(() => null);
        const e = branded(guild, "D\xE9part").setTitle("\u{1F6AA} Licenciement").setDescription(`**${d?.nom || u?.username || "Un employ\xE9"}** (<@${uid}>) ne fait plus partie de l'\xE9quipe **${brand(guild).name}**.`);
        if (info.raison) e.addFields({ name: "Raison", value: String(info.raison).slice(0, 1024) });
        if (u) e.setThumbnail(u.displayAvatarURL({ size: 256 }));
        await bye.send({ embeds: [e], allowedMentions: { parse: [] } }).catch((x) => console.error("[licenciement]", x.message));
      }
      delete P(guild.id).staff[uid];
      db.save();
      const member = await guild.members.fetch(uid).catch(() => null);
      if (!member) return { removed: 0, kept: [], failed: [] };
      let keep = guild.roles.cache.filter((r) => normR(r.name).includes("citoyen"));
      if (!keep.size) keep = guild.roles.cache.filter((r) => (cfg.autoroles || []).includes(r.id));
      const removable = member.roles.cache.filter((r) => r.id !== guild.id && !r.managed && !keep.has(r.id));
      const ok = removable.filter((r) => r.editable), failed = removable.filter((r) => !r.editable).map((r) => r);
      if (ok.size) await member.roles.remove([...ok.keys()], reason || "Renvoi").catch((e) => { failed.push(...ok.values()); ok.clear(); console.error("[renvoi]", e.message); });
      const cit = keep.find((r) => r.editable && !member.roles.cache.has(r.id) && normR(r.name).includes("citoyen"));
      if (cit) await member.roles.add(cit, "Renvoi : redevient citoyen").catch(() => {});
      return { removed: ok.size, kept: [...keep.values()], failed };
    }
    var fireTxt = (r) => `${r.removed} r\xF4le(s) retir\xE9(s)${r.kept.length ? `, gard\xE9 : ${r.kept.map((x) => x.name).join(", ")}` : ""}.${r.failed.length ? ` ⚠️ Impossible de retirer ${r.failed.map((x) => x.name).join(", ")} (r\xF4le plus haut que celui du bot).` : ""}`;
    function setGrade(gid, uid, gradeId) {
      const g = grades(gid).find((x) => x.id === gradeId);
      if (!g) return null;
      staffOf(gid, uid).grade = g.id;
      db.save();
      return g;
    }
    module2.exports = { compute, computeWeek, finish, periodTxt, renderPayslip, runPayroll, grades, gradeOf, setGrade, staffOf, onIdPhoto, decideId, pendingBuffer, handleComponent, money, DEFAULT_GRADES, paidView, postProposals, hire, fire, fireTxt };
  }
});

// src/utils/rh3.js — /promotion, avertissements (Avert 1/2/3), synchro des rôles Discord -> site
var require_rh3 = __commonJS({
  "src/utils/rh3.js"(exports2, module2) {
    var { SlashCommandBuilder, Events } = require("discord.js");
    var db = require_db();
    var Q = require_quota();
    var { ok, err, reply, branded, brand } = require_embed();
    var { log } = require_logs();
    var G = () => require_grades();
    var D = () => require_dossier();
    var normR = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
    var day = (t) => new Date(t).toLocaleDateString("fr-BE", { timeZone: "Europe/Brussels" });
    // Pendant que le bot change lui-même des rôles, on ignore les événements Discord de ce membre
    var busy = new Map();
    var hold = (uid) => busy.set(uid, Date.now() + 3e3);
    var isBusy = (uid) => (busy.get(uid) || 0) > Date.now();

    function W(gid) {
      const cfg = db.get(gid);
      if (!cfg.warns || typeof cfg.warns !== "object") cfg.warns = {};
      const w = cfg.warns;
      if (!Array.isArray(w.roles)) w.roles = [null, null, null];
      if (!w.list || typeof w.list !== "object") w.list = {};
      if (w.autoQuota === void 0) w.autoQuota = true;
      if (w.channel === void 0) w.channel = null;
      if (w.sanctionChannel === void 0) w.sanctionChannel = null;
      return w;
    }
    // Rôle du niveau n (1..3) : celui choisi sur le site, sinon un rôle nommé « Avert n » / « Avertissement n »
    function levelRole(guild, n) {
      const id = W(guild.id).roles[n - 1];
      if (id && guild.roles.cache.has(id)) return guild.roles.cache.get(id);
      return guild.roles.cache.find((r) => {
        const x = normR(r.name);
        return x.includes("avert") && x.replace(/\D/g, "") === String(n);
      }) || null;
    }
    var levelRoles = (guild) => [1, 2, 3].map((n) => levelRole(guild, n));
    var warnsOf = (gid, uid) => W(gid).list[uid] || [];
    var nameOf = (guild, uid) => db.get(guild.id).dossiers.list[uid]?.nom || guild.members.cache.get(uid)?.displayName || `<@${uid}>`;

    async function applyWarnRoles(guild, uid) {
      const member = await guild.members.fetch(uid).catch(() => null);
      if (!member) return;
      const level = Math.min(3, warnsOf(guild.id, uid).length);
      const roles = levelRoles(guild);
      hold(uid);
      for (let n = 1; n <= 3; n++) {
        const r = roles[n - 1];
        if (!r) continue;
        if (n === level && !member.roles.cache.has(r.id)) await member.roles.add(r, "Avertissement").catch(() => {});
        if (n !== level && member.roles.cache.has(r.id)) await member.roles.remove(r, "Avertissement").catch(() => {});
      }
    }
    function alertChannel(guild) {
      const cfg = db.get(guild.id);
      return [W(guild.id).channel, cfg.pay?.bilanChannel, cfg.logs?.channel].map((id) => id && guild.channels.cache.get(id)).find(Boolean) || null;
    }
    async function addWarn(guild, uid, reason, by, { auto = false, silent = false } = {}) {
      const w = W(guild.id);
      const list = w.list[uid] || (w.list[uid] = []);
      list.push({ at: Date.now(), by: by || null, reason: String(reason || "Sans raison").slice(0, 300), auto: !!auto });
      db.save();
      const level = list.length;
      if (!silent) await applyWarnRoles(guild, uid);
      D().refresh(guild, uid);
      const txt = `\u26A0\uFE0F **Avertissement ${level}/3** pour <@${uid}>${auto ? " (automatique)" : by ? ` par ${/^\d+$/.test(by) ? `<@${by}>` : by}` : ""}\n**Raison :** ${String(reason || "Sans raison").slice(0, 300)}`;
      const d = db.get(guild.id).dossiers.list[uid];
      const ch = d && guild.channels.cache.get(d.channelId);
      if (ch) await ch.send({ content: `<@${uid}>`, embeds: [branded(guild, "Avertissement").setDescription(txt)], allowedMentions: { users: [uid] } }).catch(() => {});
      else await guild.client.users.fetch(uid).then((u) => u.send({ embeds: [branded(guild, "Avertissement").setDescription(txt)] })).catch(() => {});
      await log(guild, branded(guild, "Avertissements").setDescription(txt));
      // Salon des sanctions : annonce avec ping de la personne sanctionn\xE9e
      const sc = W(guild.id).sanctionChannel && guild.channels.cache.get(W(guild.id).sanctionChannel);
      if (sc) await sc.send({ content: `<@${uid}>`, embeds: [branded(guild, "Sanctions").setTitle(`\u26A0\uFE0F Avertissement ${level}/3`).setDescription(`**Employ\xE9 :** <@${uid}>${d?.nom ? ` (${d.nom})` : ""}\n**Raison :** ${String(reason || "Sans raison").slice(0, 300)}${auto ? "\n*Avertissement automatique (quota non atteint)*" : by ? `\n**Donn\xE9 par :** ${/^\d+$/.test(by) ? `<@${by}>` : by}` : ""}${level >= 3 ? "\n\n\u{1F6A8} **3e avertissement : licenciement envisag\xE9.**" : ""}`)], allowedMentions: { users: [uid] } }).catch((e) => console.warn("[sanctions]", e.message));
      if (level >= 3) {
        const a = alertChannel(guild);
        if (a) await a.send({ embeds: [branded(guild, "Avertissements").setTitle("\u{1F6A8} 3 avertissements").setDescription(`**${nameOf(guild, uid)}** (<@${uid}>) a atteint **${level} avertissements**.\nUn licenciement est \xE0 envisager : \`/dossier depart\` ou bouton \xAB Renvoyer \xBB sur le site.`)], allowedMentions: { parse: [] } }).catch(() => {});
      }
      return level;
    }
    async function removeWarn(guild, uid, index = null) {
      const w = W(guild.id);
      const list = w.list[uid] || [];
      if (!list.length) throw Object.assign(new Error("Aucun avertissement \xE0 retirer."), { status: 400 });
      const k = index === null || index === void 0 || index === "" ? list.length - 1 : Number(index);
      if (!(k >= 0 && k < list.length)) throw Object.assign(new Error("Avertissement introuvable."), { status: 404 });
      const [gone] = list.splice(k, 1);
      if (!list.length) delete w.list[uid];
      db.save();
      await applyWarnRoles(guild, uid);
      D().refresh(guild, uid);
      return { gone, level: list.length };
    }
    // Fin de semaine : avertissement automatique si le quota n'est pas atteint (une seule fois par semaine)
    async function autoQuotaWarns(guild) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const w = W(gid);
      if (!w.autoQuota) return [];
      const key = String(cfg.quota.weekStart || "none");
      if (w.lastAuto === key) return [];
      w.lastAuto = key;
      db.save();
      const ids = new Set(Object.entries(cfg.dossiers.list).filter(([, d]) => d.status === "employe").map(([id]) => id));
      const emp = cfg.company.employeeRole;
      if (emp) for (const m of guild.members.cache.values()) if (!m.user.bot && m.roles.cache.has(emp)) ids.add(m.id);
      const done = [];
      for (const uid of ids) {
        if (G().gradeOf(gid, uid)?.noQuota) continue;
        const goal = Q.goalOf(gid, uid), have = Q.doneOf(gid, uid);
        if (!(goal > 0) || have >= goal) continue;
        await addWarn(guild, uid, `Quota non atteint : ${Q.unit(gid, have)} / ${Q.unit(gid, goal)} (semaine du ${cfg.quota.weekStart ? day(cfg.quota.weekStart) : "?"})`, null, { auto: true });
        done.push(uid);
      }
      return done;
    }

    // ---------- nom RP <-> pseudo Discord ----------
    var slugNom = (nom) => nom.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "dossier";
    // Change le pseudo sur le serveur. Renvoie null si c'est fait, sinon la raison.
    async function setNick(guild, uid, nom) {
      const member = await guild.members.fetch(uid).catch(() => null);
      if (!member) return "membre introuvable sur le serveur";
      const nick = String(nom || "").trim().slice(0, 32);
      if (!nick || member.displayName === nick) return null;
      if (member.id === guild.ownerId) return "Discord ne permet pas de renommer le propri\xE9taire du serveur";
      if (!member.manageable) return "son r\xF4le est plus haut que celui du bot";
      hold(uid);
      return member.setNickname(nick, "Nom RP mis \xE0 jour").then(() => null).catch((e) => e.message);
    }
    // Renomme le salon du dossier et met la fiche \xE0 jour
    async function renameDossier(guild, uid, nom) {
      const d = db.get(guild.id).dossiers.list[uid];
      if (!d) return;
      d.nom = nom;
      db.save();
      const ch = guild.channels.cache.get(d.channelId);
      if (ch) {
        const prefix = ch.name.includes("\u30FB") ? ch.name.split("\u30FB")[0] : "\u{1F4C1}";
        const name = `${prefix}\u30FB${slugNom(nom)}`;
        if (ch.name !== name) await ch.setName(name).catch(() => {});
        await ch.setTopic(`Dossier de ${nom} (${uid})`).catch(() => {});
      }
      await D().updateFiche(guild, uid).catch(() => {});
    }

    // ---------- r\xE9embauche ----------
    async function rehire(guild, uid, { grade = null, resetWarns = true, by = null } = {}) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const d = cfg.dossiers.list[uid];
      const member = await guild.members.fetch(uid).catch(() => null);
      if (!member) throw Object.assign(new Error("Ce membre n'est plus sur le serveur Discord."), { status: 404 });
      if (d && d.status === "employe") throw Object.assign(new Error("Il fait d\xE9j\xE0 partie de l'\xE9quipe."), { status: 400 });
      let ch = d && guild.channels.cache.get(d.channelId);
      if (!d || !ch) {
        // plus de salon : nouveau dossier
        ch = await D().createDossier(guild, member.user, { nom: d?.nom || member.displayName, infos: d?.infos || null, status: "employe" });
      } else {
        d.status = "employe";
        d.acceptedAt = Date.now();
        d.rehiredAt = Date.now();
        delete d.leftAt;
        delete d.leftReason;
        const cat = await D().ensureCategory(guild).catch(() => null);
        if (cat && ch.parentId !== cat.id) await ch.setParent(cat.id, { lockPermissions: false, reason: "R\xE9embauche" }).catch(() => {});
        await ch.permissionOverwrites.edit(uid, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true, AttachFiles: true }).catch(() => {});
        await ch.setName(`\u{1F468}\u200D\u{1F373}\u30FB${slugNom(d.nom || member.displayName)}`).catch(() => {});
      }
      if (resetWarns && W(gid).list[uid]) delete W(gid).list[uid];
      db.save();
      const hired = await G().hire(guild, uid, member);
      if (grade) await promote(guild, uid, grade, by, "R\xE9embauche", { announce: false }).catch(() => {});
      await applyWarnRoles(guild, uid);
      await D().updateFiche(guild, uid).catch(() => {});
      await ch.send({ content: `<@${uid}>`, embeds: [branded(guild, "Dossier").setDescription(`\u{1F504} **Bon retour dans l'\xE9quipe ${brand(guild).name} !**\nTu es r\xE9embauch\xE9 au grade **${G().gradeOf(gid, uid).name}**.${by ? `\n*Par ${/^\d+$/.test(by) ? `<@${by}>` : by}*` : ""}`)], allowedMentions: { users: [uid] } }).catch(() => {});
      await log(guild, branded(guild, "Dossiers").setDescription(`\u{1F504} <@${uid}> r\xE9embauch\xE9 (${G().gradeOf(gid, uid).name})${by ? ` par ${/^\d+$/.test(by) ? `<@${by}>` : by}` : ""}.`));
      return { channel: ch, grade: G().gradeOf(gid, uid), hired };
    }

    // ---------- anciens employ\xE9s : cat\xE9gorie d'archive + r\xE9embauche ----------
    var ARCH = "\u{1F6AA} ANCIENS EMPLOY\xC9S";
    async function archiveCategory(guild) {
      const { ChannelType, PermissionFlagsBits: P } = require("discord.js");
      const d = db.get(guild.id).dossiers;
      const ok2 = (c) => c && c.type === ChannelType.GuildCategory && guild.channels.cache.filter((x) => x.parentId === c.id).size < 50;
      const saved = d.archiveCategory && guild.channels.cache.get(d.archiveCategory);
      if (ok2(saved)) return saved;
      const found = guild.channels.cache.find((c) => c.type === ChannelType.GuildCategory && c.name.startsWith(ARCH) && ok2(c));
      const n = guild.channels.cache.filter((c) => c.type === ChannelType.GuildCategory && c.name.startsWith(ARCH)).size;
      const cat = found || await guild.channels.create({
        name: n ? `${ARCH} ${n + 1}` : ARCH,
        type: ChannelType.GuildCategory,
        permissionOverwrites: [
          { id: guild.id, deny: [P.ViewChannel] },
          { id: guild.members.me.id, allow: [P.ViewChannel, P.SendMessages, P.ManageChannels, P.ManageMessages, P.AttachFiles, P.EmbedLinks] },
          ...D().staffIds(guild).map((id) => ({ id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles] }))
        ]
      });
      d.archiveCategory = cat.id;
      db.save();
      return cat;
    }
    // Range le salon du dossier dans la cat\xE9gorie des anciens employ\xE9s
    async function archiveDossier(guild, uid) {
      const d = db.get(guild.id).dossiers.list[uid];
      const ch = d && guild.channels.cache.get(d.channelId);
      if (!ch) return false;
      const cat = await archiveCategory(guild).catch((e) => (console.warn("[archive]", e.message), null));
      if (!cat || ch.parentId === cat.id) return false;
      await ch.setParent(cat.id, { lockPermissions: false, reason: "Employ\xE9 renvoy\xE9" }).catch((e) => console.warn("[archive]", e.message));
      return true;
    }
    // ---------- promotions ----------
    function gradeRole(guild, g) {
      if (g.roleId && guild.roles.cache.has(g.roleId)) return guild.roles.cache.get(g.roleId);
      return guild.roles.cache.find((r) => normR(r.name) === normR(g.name)) || null;
    }
    async function promote(guild, uid, gradeId, by, reason, { announce = true } = {}) {
      const gid = guild.id;
      const list = G().grades(gid);
      const from = G().gradeOf(gid, uid);
      const idx = list.findIndex((g) => g.id === from.id);
      const to = gradeId ? list.find((g) => g.id === gradeId || normR(g.name) === normR(gradeId)) : list[idx + 1];
      if (!to) throw Object.assign(new Error(gradeId ? "Grade inconnu." : `${from.name} est d\xE9j\xE0 le grade le plus haut.`), { status: 400 });
      if (to.id === from.id) throw Object.assign(new Error(`D\xE9j\xE0 au grade ${to.name}.`), { status: 400 });
      G().setGrade(gid, uid, to.id);
      const member = await guild.members.fetch(uid).catch(() => null);
      if (member) {
        hold(uid);
        for (const g of list) {
          const r = gradeRole(guild, g);
          if (!r) continue;
          if (g.id === to.id && !member.roles.cache.has(r.id)) await member.roles.add(r, "Promotion").catch(() => {});
          if (g.id !== to.id && member.roles.cache.has(r.id)) await member.roles.remove(r, "Promotion").catch(() => {});
        }
      }
      D().refresh(guild, uid);
      const up = list.findIndex((g) => g.id === to.id) > idx;
      if (announce) {
        const txt = `${up ? "\u{1F4C8} **Promotion**" : "\u{1F4C9} **Changement de grade**"} : <@${uid}> passe de **${from.name}** \xE0 **${to.name}**${by ? ` (par ${/^\d+$/.test(by) ? `<@${by}>` : by})` : ""}.${reason ? `\n**Motif :** ${String(reason).slice(0, 300)}` : ""}`;
        const d = db.get(gid).dossiers.list[uid];
        const ch = d && guild.channels.cache.get(d.channelId);
        if (ch) await ch.send({ content: `<@${uid}>`, embeds: [branded(guild, "Promotion").setDescription(txt)], allowedMentions: { users: [uid] } }).catch(() => {});
        const a = [db.get(gid).pay?.bilanChannel].map((id) => id && guild.channels.cache.get(id)).find(Boolean);
        if (a && a.id !== ch?.id) await a.send({ embeds: [branded(guild, "Promotion").setDescription(txt)], allowedMentions: { parse: [] } }).catch(() => {});
        await log(guild, branded(guild, "Promotion").setDescription(txt));
      }
      return { from, to, up };
    }

    // ---------- r\xF4les chang\xE9s \xE0 la main sur Discord -> site ----------
    async function onMemberUpdate(oldM, newM) {
      const guild = newM.guild;
      if (newM.user?.bot || isBusy(newM.id)) return;
      const had = oldM.partial ? null : oldM.roles.cache;
      const now = newM.roles.cache;
      const added = (r) => r && now.has(r.id) && (!had || !had.has(r.id));
      const removed = (r) => r && had && had.has(r.id) && !now.has(r.id);
      const gid = guild.id;
      const uid = newM.id;
      // pseudo chang\xE9 sur Discord -> nom RP du dossier
      if (!oldM.partial && oldM.displayName !== newM.displayName) {
        const d = db.get(gid).dossiers.list[uid];
        const nom = newM.displayName.trim();
        if (d && nom && d.nom !== nom) {
          const old = d.nom;
          await renameDossier(guild, uid, nom);
          await log(guild, branded(guild, "Dossiers").setDescription(`\u270F\uFE0F <@${uid}> a chang\xE9 son pseudo sur Discord : nom RP **${old || "?"}** \u2192 **${nom}** (dossier et site mis \xE0 jour).`));
        }
      }
      // grade
      const list = G().grades(gid);
      const gr = list.map((g) => ({ g, r: gradeRole(guild, g) }));
      if (gr.some((x) => added(x.r))) {
        const top = [...gr].reverse().find((x) => x.r && now.has(x.r.id));
        const cur = G().gradeOf(gid, uid);
        if (top && top.g.id !== cur.id) {
          G().setGrade(gid, uid, top.g.id);
          hold(uid);
          for (const x of gr) if (x.r && x.g.id !== top.g.id && now.has(x.r.id)) await newM.roles.remove(x.r, "Grade chang\xE9 sur Discord").catch(() => {});
          D().refresh(guild, uid);
          const d = db.get(gid).dossiers.list[uid];
          const ch = d && guild.channels.cache.get(d.channelId);
          const txt = `\u{1F396}\uFE0F Grade mis \xE0 jour depuis Discord : **${cur.name}** \u2192 **${top.g.name}**.`;
          if (ch) await ch.send({ embeds: [branded(guild, "Promotion").setDescription(txt)] }).catch(() => {});
          await log(guild, branded(guild, "Promotion").setDescription(`<@${uid}> \u2014 ${txt}`));
        }
      }
      // avertissements
      const lr = levelRoles(guild);
      if (lr.some((r) => added(r) || removed(r))) {
        let roleLevel = 0;
        lr.forEach((r, k) => { if (r && now.has(r.id)) roleLevel = k + 1; });
        const stored = Math.min(3, warnsOf(gid, uid).length);
        if (roleLevel > stored) {
          for (let n = stored; n < roleLevel; n++) await addWarn(guild, uid, "R\xF4le donn\xE9 sur Discord (raison \xE0 compl\xE9ter sur le site)", null, { silent: n < roleLevel - 1 });
        } else if (roleLevel < stored && lr.some((r) => removed(r))) {
          const w = W(gid);
          w.list[uid] = (w.list[uid] || []).slice(0, roleLevel);
          if (!w.list[uid].length) delete w.list[uid];
          db.save();
          D().refresh(guild, uid);
        }
        if (roleLevel > stored || roleLevel < stored) await applyWarnRoles(guild, uid);
      }
    }
    var memberUpdateEvent = {
      name: Events.GuildMemberUpdate,
      execute: (o, n) => onMemberUpdate(o, n).catch((e) => console.error("[r\xF4les]", e.message))
    };

    // ---------- commandes ----------
    var promotionCmd = {
      data: new SlashCommandBuilder().setName("promotion").setDescription("Promouvoir (ou changer le grade d') un employ\xE9").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true)).addStringOption((o) => o.setName("grade").setDescription("Grade (vide = grade suivant)").setAutocomplete(true)).addStringOption((o) => o.setName("motif").setDescription("Motif").setMaxLength(200)),
      async autocomplete(i) {
        const q = normR(i.options.getFocused());
        await i.respond(G().grades(i.guildId).filter((g) => normR(g.name).includes(q)).slice(0, 25).map((g) => ({ name: g.name, value: g.id })));
      },
      async execute(i) {
        if (!Q.canManage(i.member)) return reply(i, err("R\xE9serv\xE9 aux responsables."));
        const u = i.options.getUser("membre");
        await i.deferReply();
        try {
          const r = await promote(i.guild, u.id, i.options.getString("grade"), i.user.id, i.options.getString("motif"));
          return i.editReply({ embeds: [ok(`${r.up ? "\u{1F4C8}" : "\u{1F4C9}"} ${u} : **${r.from.name}** \u2192 **${r.to.name}**. Le site est \xE0 jour.`)] });
        } catch (e) {
          return i.editReply({ embeds: [err(e.message)] });
        }
      }
    };
    var rehireCmd = {
      data: new SlashCommandBuilder().setName("reembaucher").setDescription("Reprendre un ancien employ\xE9 (dossier, r\xF4les et acc\xE8s rendus)").addUserOption((o) => o.setName("membre").setDescription("Ancien employ\xE9").setRequired(true)).addStringOption((o) => o.setName("grade").setDescription("Grade (vide = premier grade)").setAutocomplete(true)).addBooleanOption((o) => o.setName("garder_avertissements").setDescription("Garder ses anciens avertissements (d\xE9faut : non)")),
      async autocomplete(i) {
        const q = normR(i.options.getFocused());
        await i.respond(G().grades(i.guildId).filter((g) => normR(g.name).includes(q)).slice(0, 25).map((g) => ({ name: g.name, value: g.id })));
      },
      async execute(i) {
        if (!Q.canManage(i.member)) return reply(i, err("R\xE9serv\xE9 aux responsables."));
        const u = i.options.getUser("membre");
        await i.deferReply();
        try {
          const r = await rehire(i.guild, u.id, { grade: i.options.getString("grade"), resetWarns: !i.options.getBoolean("garder_avertissements"), by: i.user.id });
          return i.editReply({ embeds: [ok(`\u{1F504} ${u} est r\xE9embauch\xE9 au grade **${r.grade.name}**. Dossier : ${r.channel}.`)] });
        } catch (e) {
          return i.editReply({ embeds: [err(e.message)] });
        }
      }
    };
    var avertCmd = {
      data: new SlashCommandBuilder().setName("avertissement").setDescription("Avertissements des employ\xE9s (Avert 1, 2, 3)").addSubcommand((s) => s.setName("donner").setDescription("Donner un avertissement").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true)).addStringOption((o) => o.setName("raison").setDescription("Raison").setRequired(true).setMaxLength(300))).addSubcommand((s) => s.setName("retirer").setDescription("Retirer le dernier avertissement").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true))).addSubcommand((s) => s.setName("voir").setDescription("Voir les avertissements d'un employ\xE9").addUserOption((o) => o.setName("membre").setDescription("Employ\xE9").setRequired(true))).addSubcommand((s) => s.setName("liste").setDescription("Tous les employ\xE9s avertis")),
      async execute(i) {
        if (!Q.canManage(i.member)) return reply(i, err("R\xE9serv\xE9 aux responsables."));
        const sub = i.options.getSubcommand();
        const u = i.options.getUser("membre");
        if (sub === "donner") {
          await i.deferReply();
          const lvl = await addWarn(i.guild, u.id, i.options.getString("raison"), i.user.id);
          return i.editReply({ embeds: [ok(`\u26A0\uFE0F ${u} a maintenant **${lvl} avertissement${lvl > 1 ? "s" : ""}**.${levelRole(i.guild, Math.min(3, lvl)) ? "" : `\n\u26A0\uFE0F Aucun r\xF4le \xAB Avert ${Math.min(3, lvl)} \xBB trouv\xE9 : cr\xE9e-le ou choisis-le sur le site.`}`)] });
        }
        if (sub === "retirer") {
          try {
            const r = await removeWarn(i.guild, u.id);
            return reply(i, ok(`Avertissement retir\xE9 (\xAB ${r.gone.reason} \xBB). ${u} en a maintenant **${r.level}**.`));
          } catch (e) {
            return reply(i, err(e.message));
          }
        }
        if (sub === "voir") {
          const l = warnsOf(i.guildId, u.id);
          return reply(i, branded(i.guild, "Avertissements").setTitle(`\u26A0\uFE0F ${nameOf(i.guild, u.id)} \u2014 ${l.length}/3`).setDescription(l.map((x, k) => `**${k + 1}.** ${day(x.at)} \u2014 ${x.reason}${x.auto ? " *(auto)*" : x.by ? ` \u2014 par ${/^\d+$/.test(x.by) ? `<@${x.by}>` : x.by}` : ""}`).join("\n") || "*Aucun avertissement.*"));
        }
        const all = Object.entries(W(i.guildId).list).filter(([, l]) => l.length).sort((a, b) => b[1].length - a[1].length);
        return reply(i, branded(i.guild, "Avertissements").setTitle("\u26A0\uFE0F Employ\xE9s avertis").setDescription(all.map(([id, l]) => `<@${id}> \u2014 **${l.length}/3** \xB7 dernier : ${l[l.length - 1].reason}`).join("\n").slice(0, 4e3) || "*Personne.*"));
      }
    };
    module2.exports = { archiveDossier, rehire, rehireCmd, setNick, renameDossier, W, addWarn, removeWarn, autoQuotaWarns, promote, levelRole, memberUpdateEvent, promotionCmd, avertCmd, hold };
  }
});

// src/utils/invoices.js — factures (/facture + site) : produits de la carte × quantité, total automatique, image
var require_invoices = __commonJS({
  "src/utils/invoices.js"(exports2, module2) {
    var { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder, MessageFlags } = require("discord.js");
    var db = require_db();
    var Q = require_quota();
    var { ok, err, reply, branded, brand } = require_embed();
    var { log } = require_logs();
    var G = () => require_grades();
    var money = (n) => `${(Math.round((Number(n) || 0) * 100) / 100).toLocaleString("fr-BE").replace(/\s/g, " ")} $`;
    var num = (n) => Number(n || 0).toLocaleString("fr-BE").replace(/\s/g, " ");
    var noEmoji = (s) => String(s ?? "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim();
    var FONT = '"Segoe UI", "DejaVu Sans", "Liberation Sans", Arial, sans-serif';
    var canvasLib = null;
    try {
      canvasLib = require("@napi-rs/canvas");
    } catch {
    }
    var fmtN = (n) => `F-${String(n).padStart(4, "0")}`;
    var day = (t) => new Date(t).toLocaleDateString("fr-BE", { timeZone: "Europe/Brussels" });
    var hour = (t) => new Date(t).toLocaleTimeString("fr-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit" });

    function I(gid) {
      const cfg = db.get(gid);
      if (!cfg.invoices || typeof cfg.invoices !== "object") cfg.invoices = {};
      const v = cfg.invoices;
      if (!Array.isArray(v.list)) v.list = [];
      if (!v.counter) v.counter = 0;
      if (v.channel === void 0) v.channel = null;
      if (v.quota === void 0) v.quota = false;
      return v;
    }
    var canInvoice = (member) => {
      const cfg = db.get(member.guild.id);
      return Q.canManage(member) || !!(cfg.company.employeeRole && member.roles.cache.has(cfg.company.employeeRole)) || cfg.dossiers.list[member.id]?.status === "employe";
    };
    // lignes : [{ item: id ou nom, qty }] -> prix de la carte, calcul automatique
    function compute(gid, rawLines, discountPct = 0) {
      const items = db.get(gid).menu.items;
      const lines = [];
      for (const l of rawLines || []) {
        const qty = Math.round(Number(l.qty));
        if (!l.item || !(qty > 0)) continue;
        const key = String(l.item).toLowerCase();
        const it = items.find((x) => x.id === l.item) || items.find((x) => x.name.toLowerCase() === key) || items.find((x) => x.name.toLowerCase().includes(key));
        if (!it) throw Object.assign(new Error(`Produit introuvable sur la carte : ${l.item}`), { status: 400 });
        const price = l.price !== void 0 && l.price !== null && l.price !== "" ? Math.max(0, Number(l.price) || 0) : it.price;
        const same = lines.find((x) => x.id === it.id && x.price === price);
        if (same) {
          same.qty += qty;
          same.total = Math.round(same.qty * same.price * 100) / 100;
        } else lines.push({ id: it.id, name: it.name, price, qty, total: Math.round(qty * price * 100) / 100 });
      }
      if (!lines.length) throw Object.assign(new Error("Ajoute au moins un produit avec une quantit\xE9."), { status: 400 });
      const subtotal = Math.round(lines.reduce((s, l) => s + l.total, 0) * 100) / 100;
      const discount = Math.max(0, Math.min(100, Number(discountPct) || 0));
      const discountAmount = Math.round(subtotal * discount) / 100;
      const total = Math.round((subtotal - discountAmount) * 100) / 100;
      const qty = lines.reduce((s, l) => s + l.qty, 0);
      return { lines, subtotal, discount, discountAmount, total, qty };
    }

    function rr(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
    function fitText(ctx, text, maxW, size, weight = "bold") {
      let s = size;
      do {
        ctx.font = `${weight} ${s}px ${FONT}`;
        s -= 2;
      } while (ctx.measureText(text).width > maxW && s > 10);
    }
    async function render(guild, inv) {
      if (!canvasLib) return null;
      const b = db.get(guild.id).brand;
      const W = 1200;
      const rowsH = inv.lines.length * 56;
      const H = 300 + 210 + 70 + rowsH + (inv.discount ? 50 : 0) + 190 + (inv.note ? 70 : 0) + 70;
      const c = canvasLib.createCanvas(W, H);
      const ctx = c.getContext("2d");
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#061033");
      bg.addColorStop(1, "#0b1d4f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(147,197,253,0.05)";
      ctx.lineWidth = 2;
      for (let x = -H; x < W; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.lineTo(x + H, 0);
        ctx.stroke();
      }
      const HH = 250;
      try {
        if (b.theme === "simple") throw 0;
        ctx.drawImage(require_scene().renderScene(W, HH, "banner"), 0, 0);
      } catch {
        const g = ctx.createLinearGradient(0, 0, W, HH);
        g.addColorStop(0, "#060f2b");
        g.addColorStop(1, "#2563eb");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, HH);
      }
      const ov = ctx.createLinearGradient(0, 0, W * 0.6, 0);
      ov.addColorStop(0, "rgba(3,8,28,0.9)");
      ov.addColorStop(1, "rgba(3,8,28,0)");
      ctx.fillStyle = ov;
      ctx.fillRect(0, 0, W, HH);
      const bar = ctx.createLinearGradient(0, 0, W, 0);
      bar.addColorStop(0, "#1d4ed8");
      bar.addColorStop(0.5, "#60a5fa");
      bar.addColorStop(1, "#1d4ed8");
      ctx.fillStyle = bar;
      ctx.fillRect(0, HH - 6, W, 6);
      ctx.fillStyle = "#93c5fd";
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText(`FACTURE N\xB0 ${fmtN(inv.n)}`, 60, 82);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 14;
      fitText(ctx, noEmoji(b.name).toUpperCase(), 560, 72, "900");
      ctx.fillText(noEmoji(b.name).toUpperCase(), 60, 158);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(219,234,254,0.9)";
      fitText(ctx, noEmoji(b.slogan || ""), 560, 24, "500");
      ctx.fillText(noEmoji(b.slogan || ""), 60, 200);
      const card = (x, y, w, h, title) => {
        rr(ctx, x, y, w, h, 18);
        ctx.fillStyle = "rgba(15,30,72,0.92)";
        ctx.fill();
        ctx.strokeStyle = "rgba(96,165,250,0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = `bold 16px ${FONT}`;
        const tw = ctx.measureText(title).width;
        rr(ctx, x + 18, y - 16, tw + 40, 32, 16);
        ctx.fillStyle = "#1d4ed8";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(title, x + 38, y + 6);
      };
      const kv = (x, y, w, k, v) => {
        ctx.textAlign = "left";
        ctx.font = `500 20px ${FONT}`;
        ctx.fillStyle = "#bfdbfe";
        ctx.fillText(k, x, y);
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffffff";
        fitText(ctx, v, w - ctx.measureText(k).width - 30, 20, "bold");
        ctx.fillText(v, x + w, y);
        ctx.textAlign = "left";
      };
      // client / facture
      let y = 290;
      card(50, y, 540, 170, "CLIENT");
      kv(80, y + 58, 480, "Nom", noEmoji(inv.client));
      kv(80, y + 100, 480, "Compte Discord", inv.clientTag ? noEmoji(inv.clientTag) : "\u2014");
      kv(80, y + 142, 480, "Vendeur", noEmoji(inv.byName || "\u2014"));
      card(610, y, 540, 170, "FACTURE");
      kv(640, y + 58, 480, "Num\xE9ro", fmtN(inv.n));
      kv(640, y + 100, 480, "Date", `${day(inv.at)} \xE0 ${hour(inv.at)}`);
      kv(640, y + 142, 480, "Articles", num(inv.qty));
      // lignes
      y += 210;
      const tH = 70 + rowsH + (inv.discount ? 50 : 0) + 20;
      card(50, y, 1100, tH, "D\xC9TAIL DE LA COMMANDE");
      const cols = [80, 640, 800, 1120];
      ctx.font = `bold 15px ${FONT}`;
      ctx.fillStyle = "#93c5fd";
      ctx.fillText("PRODUIT", cols[0], y + 50);
      ctx.textAlign = "right";
      ctx.fillText("PRIX UNITAIRE", cols[1] + 60, y + 50);
      ctx.fillText("QUANTIT\xC9", cols[2] + 60, y + 50);
      ctx.fillText("TOTAL", cols[3], y + 50);
      ctx.textAlign = "left";
      let ly = y + 70;
      inv.lines.forEach((l, k) => {
        if (k % 2 === 0) {
          ctx.fillStyle = "rgba(96,165,250,0.06)";
          ctx.fillRect(66, ly, 1068, 56);
        }
        ctx.fillStyle = "#ffffff";
        fitText(ctx, noEmoji(l.name), 500, 22, "600");
        ctx.fillText(noEmoji(l.name), cols[0], ly + 36);
        ctx.textAlign = "right";
        ctx.font = `500 21px ${FONT}`;
        ctx.fillStyle = "#dbeafe";
        ctx.fillText(money(l.price), cols[1] + 60, ly + 36);
        ctx.fillText(`\xD7 ${num(l.qty)}`, cols[2] + 60, ly + 36);
        ctx.font = `bold 22px ${FONT}`;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(money(l.total), cols[3], ly + 36);
        ctx.textAlign = "left";
        ly += 56;
      });
      if (inv.discount) {
        ctx.font = `500 20px ${FONT}`;
        ctx.fillStyle = "#86efac";
        ctx.fillText(`Remise ${num(inv.discount)} % (sur ${money(inv.subtotal)})`, cols[0], ly + 34);
        ctx.textAlign = "right";
        ctx.font = `bold 21px ${FONT}`;
        ctx.fillText(`- ${money(inv.discountAmount)}`, cols[3], ly + 34);
        ctx.textAlign = "left";
        ly += 50;
      }
      // total + statut
      y += tH + 30;
      const paid = inv.status === "paid";
      rr(ctx, 50, y, 640, 130, 20);
      ctx.fillStyle = paid ? "rgba(22,101,52,0.35)" : "rgba(120,53,15,0.35)";
      ctx.fill();
      ctx.strokeStyle = paid ? "#4ade80" : "#fbbf24";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `bold 18px ${FONT}`;
      ctx.fillStyle = paid ? "#86efac" : "#fcd34d";
      ctx.fillText("STATUT", 80, y + 45);
      ctx.font = `900 40px ${FONT}`;
      ctx.fillText(paid ? "PAY\xC9E" : "\xC0 PAYER", 80, y + 98);
      if (paid && inv.paidAt) {
        ctx.font = `500 18px ${FONT}`;
        ctx.fillStyle = "#bbf7d0";
        ctx.fillText(`le ${day(inv.paidAt)}`, 330, y + 96);
      }
      rr(ctx, 710, y, 440, 130, 20);
      const tg = ctx.createLinearGradient(710, 0, 1150, 0);
      tg.addColorStop(0, "#1d4ed8");
      tg.addColorStop(1, "#3b82f6");
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.fillStyle = "#dbeafe";
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText("TOTAL \xC0 PAYER", 740, y + 45);
      ctx.fillStyle = "#ffffff";
      fitText(ctx, money(inv.total), 380, 52, "900");
      ctx.fillText(money(inv.total), 740, y + 105);
      y += 160;
      if (inv.note) {
        ctx.font = `italic 20px ${FONT}`;
        ctx.fillStyle = "#bfdbfe";
        fitText(ctx, `Note : ${noEmoji(inv.note)}`, 1100, 20, "italic 500");
        ctx.fillText(`Note : ${noEmoji(inv.note)}`, 50, y + 20);
        y += 60;
      }
      ctx.font = `500 15px ${FONT}`;
      ctx.fillStyle = "rgba(147,197,253,0.6)";
      ctx.fillText(`Merci pour votre commande \u2014 ${noEmoji(b.name)} \u2022 Facture g\xE9n\xE9r\xE9e automatiquement`, 50, H - 30);
      return c.encode("png");
    }
    var row = (inv) => new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`fac:paid:${inv.n}`).setLabel(inv.status === "paid" ? "Pay\xE9e" : "Marquer pay\xE9e").setEmoji("\u{1F4B8}").setStyle(inv.status === "paid" ? ButtonStyle.Success : ButtonStyle.Primary).setDisabled(inv.status === "paid")
    );
    var embedOf = (guild, inv) => branded(guild, "Factures").setTitle(`\u{1F9FE} Facture ${fmtN(inv.n)} \u2014 ${inv.client}`).setDescription(inv.lines.map((l) => `\u2022 **${l.name}** \u2014 ${money(l.price)} \xD7 ${num(l.qty)} = **${money(l.total)}**`).join("\n") + (inv.discount ? `
\u2022 Remise ${num(inv.discount)} % : **- ${money(inv.discountAmount)}**` : "")).addFields(
      { name: "\u{1F4B5} Total", value: `**${money(inv.total)}**`, inline: true },
      { name: "\u{1F9D1}\u200D\u{1F373} Vendeur", value: inv.byId ? `<@${inv.byId}>` : inv.byName || "\u2014", inline: true },
      { name: "\u{1F4CC} Statut", value: inv.status === "paid" ? `\u2705 Pay\xE9e${inv.paidAt ? ` le ${day(inv.paidAt)}` : ""}` : "\u23F3 \xC0 payer", inline: true }
    ).setImage("attachment://facture.png");

    // Cr\xE9e la facture : calcule, enregistre, poste l'image (salon des factures + salon donn\xE9), MP au client
    async function create(guild, data) {
      const gid = guild.id;
      const v = I(gid);
      const client = String(data.client || "").trim().slice(0, 60);
      if (!client) throw Object.assign(new Error("Indique le nom du client."), { status: 400 });
      const calc = compute(gid, data.lines, data.discount);
      v.counter += 1;
      const clientUser = data.clientId ? await guild.client.users.fetch(data.clientId).catch(() => null) : null;
      const inv = { n: v.counter, at: Date.now(), client, clientId: clientUser?.id || null, clientTag: clientUser ? clientUser.username : null, byId: data.byId || null, byName: data.byName || null, note: String(data.note || "").trim().slice(0, 200) || null, status: "pending", paidAt: null, msgs: [], ...calc };
      v.list.unshift(inv);
      v.list = v.list.slice(0, 500);
      const addQuota = data.quota === void 0 ? v.quota : !!data.quota;
      if (addQuota && inv.byId) {
        Q.add(gid, inv.byId, inv.qty, inv.byId, `Facture ${fmtN(inv.n)} \u2014 ${client}`);
        inv.quotaAdded = inv.qty;
      }
      db.save();
      const img = await render(guild, inv).catch((e) => (console.warn("[facture] image :", e.message), null));
      const payload = () => ({ embeds: [embedOf(guild, inv).setImage(img ? "attachment://facture.png" : null)], files: img ? [new AttachmentBuilder(img, { name: "facture.png" })] : [], components: [row(inv)] });
      const targets = [];
      const arch = v.channel && guild.channels.cache.get(v.channel);
      if (arch) targets.push(arch);
      const here = data.channelId && guild.channels.cache.get(data.channelId);
      if (here && here.id !== arch?.id && !data.skipHere) targets.push(here);
      for (const ch of targets) {
        const m = await ch.send(payload()).catch((e) => (console.warn("[facture]", e.message), null));
        if (m) inv.msgs.push({ c: ch.id, m: m.id });
      }
      if (clientUser && data.dm !== false) {
        const dm = await clientUser.send({ ...payload(), components: [] }).catch(() => null);
        inv.dmSent = !!dm;
      }
      db.save();
      await log(guild, branded(guild, "Factures").setDescription(`\u{1F9FE} Facture **${fmtN(inv.n)}** \u2014 ${client} \u2014 **${money(inv.total)}** (${num(inv.qty)} article(s)) par ${inv.byId ? `<@${inv.byId}>` : inv.byName || "?"}`));
      return { inv, img };
    }
    async function setPaid(guild, n, paid = true, by = null) {
      const v = I(guild.id);
      const inv = v.list.find((x) => x.n === Number(n));
      if (!inv) throw Object.assign(new Error("Facture introuvable."), { status: 404 });
      inv.status = paid ? "paid" : "pending";
      inv.paidAt = paid ? Date.now() : null;
      inv.paidBy = paid ? by : null;
      db.save();
      const img = await render(guild, inv).catch(() => null);
      for (const r of inv.msgs || []) {
        const ch = guild.channels.cache.get(r.c);
        const m = ch && await ch.messages.fetch(r.m).catch(() => null);
        if (m) await m.edit({ embeds: [embedOf(guild, inv).setImage(img ? "attachment://facture.png" : null)], files: img ? [new AttachmentBuilder(img, { name: "facture.png" })] : [], attachments: [], components: [row(inv)] }).catch(() => {});
      }
      return inv;
    }
    async function remove(guild, n) {
      const v = I(guild.id);
      const inv = v.list.find((x) => x.n === Number(n));
      if (!inv) throw Object.assign(new Error("Facture introuvable."), { status: 404 });
      for (const r of inv.msgs || []) {
        const ch = guild.channels.cache.get(r.c);
        const m = ch && await ch.messages.fetch(r.m).catch(() => null);
        if (m) await m.delete().catch(() => {});
      }
      if (inv.quotaAdded && inv.byId) Q.add(guild.id, inv.byId, -inv.quotaAdded, inv.byId, `Facture ${fmtN(inv.n)} annul\xE9e`);
      v.list = v.list.filter((x) => x !== inv);
      db.save();
      return inv;
    }

    var MAXL = 5;
    var cmd = {
      prefix: "fac",
      data: (() => {
        const s = new SlashCommandBuilder().setName("facture").setDescription("Cr\xE9er une facture (prix de la carte \xD7 quantit\xE9, total automatique)").addStringOption((o) => o.setName("client").setDescription("Nom du client (RP ou entreprise)").setRequired(true).setMaxLength(60));
        s.addStringOption((o) => o.setName("produit").setDescription("Produit de la carte").setRequired(true).setAutocomplete(true));
        s.addIntegerOption((o) => o.setName("quantite").setDescription("Quantit\xE9").setRequired(true).setMinValue(1).setMaxValue(1e5));
        for (let k = 2; k <= MAXL; k++) {
          s.addStringOption((o) => o.setName(`produit${k}`).setDescription(`Produit n\xB0${k}`).setAutocomplete(true));
          s.addIntegerOption((o) => o.setName(`quantite${k}`).setDescription(`Quantit\xE9 n\xB0${k}`).setMinValue(1).setMaxValue(1e5));
        }
        s.addUserOption((o) => o.setName("membre").setDescription("Compte Discord du client (re\xE7oit la facture en MP)"));
        s.addNumberOption((o) => o.setName("remise").setDescription("Remise en %").setMinValue(0).setMaxValue(100));
        s.addStringOption((o) => o.setName("note").setDescription("Note sur la facture").setMaxLength(200));
        s.addBooleanOption((o) => o.setName("quota").setDescription("Ajouter les articles vendus \xE0 mon quota"));
        return s;
      })(),
      async autocomplete(i) {
        const q = i.options.getFocused().toLowerCase();
        const items = db.get(i.guildId).menu.items;
        await i.respond(items.filter((x) => x.name.toLowerCase().includes(q)).slice(0, 25).map((x) => ({ name: `${x.name} \u2014 ${money(x.price)}`.slice(0, 100), value: x.id })));
      },
      async execute(i) {
        if (!canInvoice(i.member)) return reply(i, err("R\xE9serv\xE9 aux employ\xE9s."));
        if (!db.get(i.guildId).menu.items.length) return reply(i, err("La carte est vide : ajoute tes produits avec `/carte ajouter` ou sur le site."));
        const lines = [{ item: i.options.getString("produit"), qty: i.options.getInteger("quantite") }];
        for (let k = 2; k <= MAXL; k++) {
          const it = i.options.getString(`produit${k}`);
          const qty = i.options.getInteger(`quantite${k}`);
          if (it || qty) lines.push({ item: it, qty: qty || 1 });
          if (qty && !it) return reply(i, err(`Tu as mis une quantit\xE9 n\xB0${k} sans produit.`));
        }
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        try {
          const member = i.options.getUser("membre");
          const v = I(i.guildId);
          const { inv } = await create(i.guild, {
            client: i.options.getString("client"),
            clientId: member?.id,
            lines,
            discount: i.options.getNumber("remise") || 0,
            note: i.options.getString("note"),
            quota: i.options.getBoolean("quota") ?? void 0,
            byId: i.user.id,
            byName: i.member.displayName,
            channelId: i.channelId
          });
          return i.editReply({ embeds: [ok(`\u{1F9FE} Facture **${fmtN(inv.n)}** cr\xE9\xE9e : **${money(inv.total)}** pour ${num(inv.qty)} article(s).${v.channel && v.channel !== i.channelId ? ` Copie dans <#${v.channel}>.` : ""}${member ? inv.dmSent ? " Envoy\xE9e en MP au client." : " \u26A0\uFE0F MP impossible (le client bloque ses messages priv\xE9s)." : ""}${inv.quotaAdded ? ` +${num(inv.quotaAdded)} \xE0 ton quota.` : ""}`)] });
        } catch (e) {
          return i.editReply({ embeds: [err(e.message)] });
        }
      },
      async handleComponent(i) {
        const [, action, n] = i.customId.split(":");
        if (action !== "paid") return;
        if (!canInvoice(i.member)) return reply(i, err("R\xE9serv\xE9 \xE0 l'\xE9quipe."));
        await i.deferUpdate().catch(() => {});
        try {
          await setPaid(i.guild, n, true, i.user.id);
        } catch (e) {
          return i.followUp({ embeds: [err(e.message)], flags: MessageFlags.Ephemeral }).catch(() => {});
        }
      }
    };
    module2.exports = { I, compute, create, setPaid, remove, render, cmd, fmtN };
  }
});

// src/utils/infos.js — intégrations « Grille des salaires » et « Radio de l'entreprise » (mises à jour automatiquement)
var require_infos = __commonJS({
  "src/utils/infos.js"(exports2, module2) {
    var { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require("discord.js");
    var db = require_db();
    var Q = require_quota();
    var { ok, err, reply, branded, brand } = require_embed();
    var { bannerFor } = require_card();
    var { log } = require_logs();
    var G = () => require_grades();
    var money = (n) => `${(Math.round((Number(n) || 0) * 100) / 100).toLocaleString("fr-BE").replace(/\s/g, " ")} $`;
    var num = (n) => Number(n || 0).toLocaleString("fr-BE").replace(/\s/g, " ");
    var ICONS = ["\u{1F9D1}\u200D\u{1F373}", "\u{1F37D}\uFE0F", "\u{1F374}", "\u{1F451}", "\u2B50", "\u{1F48E}", "\u{1F3C5}", "\u{1F525}"];

    function X(gid) {
      const cfg = db.get(gid);
      if (!cfg.infos || typeof cfg.infos !== "object") cfg.infos = {};
      const x = cfg.infos;
      x.grille ||= { image: null, footer: "Bon app\xE9tit \xE0 tous !", intro: null, c: null, m: null };
      x.radio ||= { freqs: [{ name: "Principale", freq: "" }], rules: "\u2022 Radio allum\xE9e pendant tout le service.\n\u2022 Messages courts et clairs, pas de discussion priv\xE9e.\n\u2022 Ne communique jamais la fr\xE9quence en dehors de l'entreprise.", image: null, pingRole: null, c: null, m: null, updatedAt: null, updatedBy: null };
      x.reglement ||= {
        title: "R\xE8glement int\xE9rieur",
        intro: "Ce r\xE8glement s'applique \xE0 tous les employ\xE9s. En travaillant chez nous, tu t'engages \xE0 le respecter.",
        sections: [
          { title: "\u{1F91D} Comportement", text: "\u2022 Respect envers les clients, les coll\xE8gues et la direction.\n\u2022 Tenue correcte et propre pendant le service.\n\u2022 Aucune insulte, provocation ou conflit sur le lieu de travail." },
          { title: "\u{1F552} Service", text: "\u2022 Pr\xE9viens la direction en cas d'absence ou de retard.\n\u2022 La radio de l'entreprise reste allum\xE9e pendant tout le service." },
          { title: "\u{1F4E6} Ventes & quota", text: "\u2022 Chaque vente est d\xE9clar\xE9e honn\xEAtement dans le quota.\n\u2022 Le quota hebdomadaire doit \xEAtre atteint.\n\u2022 Les prix de la carte sont respect\xE9s : pas de r\xE9duction sans accord." },
          { title: "\u26A0\uFE0F Sanctions", text: "\u2022 Tout manquement peut donner un avertissement.\n\u2022 Au 3e avertissement, un licenciement est envisag\xE9.\n\u2022 Un quota non atteint donne un avertissement automatique." }
        ],
        footer: "La direction",
        image: null,
        acceptRole: null,
        c: null,
        m: null,
        updatedAt: null
      };
      return x;
    }
    var unitOf = (gid) => db.get(gid).quota.unit || "ventes";

    // ---------- Grille des salaires ----------
    function grilleEmbed(guild) {
      const gid = guild.id;
      const cfg = db.get(gid);
      const x = X(gid).grille;
      const p = cfg.pay;
      const U = unitOf(gid);
      const goal = Number(cfg.quota.goal) || 0;
      const list = G().grades(gid).filter((g) => !(Number(g.percent) > 0) && !g.noRank);
      const e = branded(guild, "R\xE9mun\xE9rations").setTitle(`\u{1F4B0} Grille des salaires \u2014 ${brand(guild).name}`).setDescription(
        (x.intro ? `${x.intro}\n\n` : "") + (goal ? `\u{1F4E6} **Quota hebdomadaire : ${num(goal)} ${U}** pour tous les grades.\n` : "") + `\u{1F4B5} Salaire calcul\xE9 **par ${U.replace(/s$/, "")} vendue** : un prix jusqu'au quota, puis un prix plus \xE9lev\xE9 au-del\xE0.`
      );
      list.forEach((g, k) => {
        e.addFields({ name: `${ICONS[k % ICONS.length]} ${g.name.toUpperCase()}`, value: `Quota : **${num(goal)}** / semaine\nAvant quota : **${money(g.priceBefore)}**\nApr\xE8s quota : **${money(g.priceAfter)}** \u{1F4C8}`, inline: true });
        if (k % 2 === 1 && k < list.length - 1) e.addFields({ name: "\u200B", value: "\u200B", inline: true });
      });
      const extra = [];
      if (p.tier?.threshold > 0 && p.tier?.amount > 0) extra.push(`\u{1F3C6} **Tout employ\xE9 qui r\xE9alise plus de ${num(p.tier.threshold)} ventes** dans la semaine re\xE7oit une **prime de ${money(p.tier.amount)}** !`);
      if (p.bonus > 0) extra.push(`\u{1F3AF} Quota atteint : **+${money(p.bonus)}**`);
      const rp = (p.rankPrimes || []).map(Number);
      if (rp.some((n) => n > 0)) extra.push(`\u{1F947} Classement de la semaine : ${rp.map((n, k) => n > 0 ? `${["1er", "2e", "3e"][k]} **${money(n)}**` : null).filter(Boolean).join(" \xB7 ")}`);
      if (extra.length) e.addFields({ name: "\u2728 Primes", value: extra.join("\n") });
      e.setFooter({ text: `${x.footer || brand(guild).name} \u2022 Mis \xE0 jour automatiquement` }).setTimestamp();
      return e;
    }
    // ---------- Radio ----------
    function radioEmbed(guild) {
      const r = X(guild.id).radio;
      const freqs = (r.freqs || []).filter((f) => f.freq);
      const e = branded(guild, "Radio").setTitle(`\u{1F4FB} Radio de l'entreprise \u2014 ${brand(guild).name}`).setDescription(
        freqs.length ? freqs.map((f) => `**${f.name || "Fr\xE9quence"}** \u2192 \`${f.freq}\``).join("\n") : "*Aucune fr\xE9quence d\xE9finie pour l'instant.*"
      );
      if (r.rules) e.addFields({ name: "\u{1F4CB} R\xE8gles radio", value: r.rules.slice(0, 1024) });
      if (r.updatedAt) e.addFields({ name: "\u{1F504} Derni\xE8re mise \xE0 jour", value: `<t:${Math.floor(r.updatedAt / 1e3)}:R>${r.updatedBy ? ` par ${/^\d+$/.test(r.updatedBy) ? `<@${r.updatedBy}>` : r.updatedBy}` : ""}` });
      e.setFooter({ text: "\u{1F512} Confidentiel \u2014 r\xE9serv\xE9 aux employ\xE9s" });
      return e;
    }
    // ---------- R\xE8glement (plusieurs int\xE9grations si le texte est long) ----------
    var { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
    function reglementEmbeds(guild) {
      const r = X(guild.id).reglement;
      const embeds = [];
      const head = branded(guild, "R\xE8glement").setTitle(`\u{1F4DC} ${r.title || "R\xE8glement"} \u2014 ${brand(guild).name}`);
      if (r.intro) head.setDescription(r.intro.slice(0, 4e3));
      embeds.push(head);
      let cur = head, size = (r.title || "").length + (r.intro || "").length + 60;
      for (const sec of r.sections || []) {
        const text = String(sec.text || "").trim();
        if (!sec.title && !text) continue;
        const parts = [];
        let rest = text || "\u200B";
        while (rest.length > 1024) {
          let cut = rest.lastIndexOf("\n", 1024);
          if (cut < 200) cut = 1024;
          parts.push(rest.slice(0, cut));
          rest = rest.slice(cut).replace(/^\n/, "");
        }
        parts.push(rest);
        parts.forEach((part, k) => {
          const name = (k ? `${sec.title || "\u200B"} (suite)` : sec.title || "\u200B").slice(0, 256);
          if (size + name.length + part.length > 5500 || (cur.data.fields || []).length >= 25) {
            if (embeds.length >= 9) return;
            cur = branded(guild, "R\xE8glement");
            embeds.push(cur);
            size = 60;
          }
          cur.addFields({ name, value: part });
          size += name.length + part.length;
        });
      }
      const last = embeds[embeds.length - 1];
      last.setFooter({ text: `${r.footer || brand(guild).name}${r.updatedAt ? " \u2022 Mis \xE0 jour" : ""}` });
      if (r.updatedAt) last.setTimestamp(r.updatedAt);
      return embeds;
    }
    var acceptRow = (guild) => {
      const r = X(guild.id).reglement;
      return r.acceptRole ? [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("regl:accept").setLabel("J'ai lu et j'accepte le r\xE8glement").setEmoji("\u2705").setStyle(ButtonStyle.Success))] : [];
    };
    async function payloadOf(guild, kind) {
      const x = X(guild.id)[kind];
      if (kind === "reglement") {
        const embeds = reglementEmbeds(guild);
        const b = await bannerFor(guild, { title: x.title || "R\xE8glement", subtitle: brand(guild).name, custom: x.image || null, name: "reglement.png" });
        if (b.url) embeds[0].setImage(b.url);
        return { embeds, files: b.files, attachments: [], components: acceptRow(guild) };
      }
      const e = kind === "grille" ? grilleEmbed(guild) : radioEmbed(guild);
      const cfg = db.get(guild.id);
      const b = await bannerFor(guild, kind === "grille" ? { title: "Grille des salaires", subtitle: cfg.quota.goal ? `Quota hebdomadaire : ${num(cfg.quota.goal)} ${unitOf(guild.id)}` : brand(guild).name, custom: x.image || null, name: "grille.png" } : { title: "Radio de l'entreprise", subtitle: "Fr\xE9quences \xE0 utiliser en service", custom: x.image || null, name: "radio.png" });
      if (b.url) e.setImage(b.url);
      return { embeds: [e], files: b.files, attachments: [] };
    }
    async function publish(guild, kind, channelId) {
      const x = X(guild.id)[kind];
      const ch = guild.channels.cache.get(channelId || x.c);
      if (!ch) throw Object.assign(new Error("Salon introuvable : choisis un salon."), { status: 400 });
      if (x.c && x.m) {
        const old = guild.channels.cache.get(x.c);
        const m = old && await old.messages.fetch(x.m).catch(() => null);
        if (m && old.id === ch.id) {
          await m.edit(await payloadOf(guild, kind));
          return { edited: true, channel: ch };
        }
        if (m) await m.delete().catch(() => {});
      }
      const { attachments, ...pl } = await payloadOf(guild, kind);
      const m = await ch.send(pl);
      x.c = ch.id;
      x.m = m.id;
      if (kind !== "grille") await m.pin().catch(() => {});
      db.save();
      return { edited: false, channel: ch };
    }
    // Met \xE0 jour le message d\xE9j\xE0 publi\xE9 (sans en poster un nouveau)
    async function refresh(guild, kind) {
      const x = X(guild.id)[kind];
      if (!x.c || !x.m) return false;
      const ch = guild.channels.cache.get(x.c);
      const m = ch && await ch.messages.fetch(x.m).catch(() => null);
      if (!m) return false;
      await m.edit(await payloadOf(guild, kind)).catch((e) => console.warn("[infos]", e.message));
      return true;
    }
    async function setFreq(guild, freqs, by, notify = true) {
      const r = X(guild.id).radio;
      const old = JSON.stringify(r.freqs);
      r.freqs = freqs.slice(0, 10).map((f) => ({ name: String(f.name || "").trim().slice(0, 40) || "Fr\xE9quence", freq: String(f.freq || "").trim().slice(0, 30) })).filter((f) => f.freq || f.name);
      const changed = JSON.stringify(r.freqs) !== old;
      if (changed) {
        r.updatedAt = Date.now();
        r.updatedBy = by || null;
      }
      db.save();
      await refresh(guild, "radio");
      if (changed && notify && r.c) {
        const ch = guild.channels.cache.get(r.c);
        const ping = r.pingRole || db.get(guild.id).company.employeeRole;
        if (ch) await ch.send({ content: `${ping ? `<@&${ping}> ` : ""}\u{1F4FB} **La fr\xE9quence radio a chang\xE9 !** Regarde le message \xE9pingl\xE9 ci-dessus.`, allowedMentions: { roles: ping ? [ping] : [] } }).then((m) => setTimeout(() => m.delete().catch(() => {}), 6e5)).catch(() => {});
      }
      return changed;
    }

    var canEdit = (member) => Q.canManage(member);
    var grilleCmd = {
      data: new SlashCommandBuilder().setName("grille").setDescription("Publier la grille des salaires (mise \xE0 jour automatique)").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addChannelOption((o) => o.setName("salon").setDescription("Salon (vide = celui d\xE9j\xE0 utilis\xE9)").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)),
      async execute(i) {
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        try {
          const r = await publish(i.guild, "grille", i.options.getChannel("salon")?.id || X(i.guildId).grille.c || i.channelId);
          return i.editReply({ embeds: [ok(`Grille des salaires ${r.edited ? "mise \xE0 jour" : "publi\xE9e"} dans ${r.channel}. Elle se met \xE0 jour toute seule quand tu changes les grades ou le quota.`)] });
        } catch (e) {
          return i.editReply({ embeds: [err(e.message)] });
        }
      }
    };
    var radioCmd = {
      data: new SlashCommandBuilder().setName("radio").setDescription("Radio de l'entreprise").addSubcommand((s) => s.setName("voir").setDescription("Voir les fr\xE9quences (visible que par toi)")).addSubcommand((s) => s.setName("frequence").setDescription("Changer une fr\xE9quence").addStringOption((o) => o.setName("frequence").setDescription("Ex : 145.20").setRequired(true).setMaxLength(30)).addStringOption((o) => o.setName("nom").setDescription("Nom (d\xE9faut : Principale)").setMaxLength(40))).addSubcommand((s) => s.setName("publier").setDescription("Publier / d\xE9placer l'int\xE9gration radio").addChannelOption((o) => o.setName("salon").setDescription("Salon").setRequired(true).addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement))),
      async execute(i) {
        const sub = i.options.getSubcommand();
        const cfg = db.get(i.guildId);
        if (sub === "voir") {
          const emp = cfg.company.employeeRole;
          if (!canEdit(i.member) && !(emp && i.member.roles.cache.has(emp)) && cfg.dossiers.list[i.user.id]?.status !== "employe") return reply(i, err("R\xE9serv\xE9 aux employ\xE9s."));
          return i.reply({ embeds: [radioEmbed(i.guild)], flags: MessageFlags.Ephemeral });
        }
        if (!canEdit(i.member)) return reply(i, err("R\xE9serv\xE9 aux responsables."));
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        try {
          if (sub === "publier") {
            const r = await publish(i.guild, "radio", i.options.getChannel("salon").id);
            return i.editReply({ embeds: [ok(`Int\xE9gration radio ${r.edited ? "mise \xE0 jour" : "publi\xE9e et \xE9pingl\xE9e"} dans ${r.channel}.`)] });
          }
          const name = (i.options.getString("nom") || "Principale").trim();
          const freqs = [...X(i.guildId).radio.freqs];
          const k = freqs.findIndex((f) => f.name.toLowerCase() === name.toLowerCase());
          if (k >= 0) freqs[k] = { ...freqs[k], freq: i.options.getString("frequence") };
          else freqs.push({ name, freq: i.options.getString("frequence") });
          await setFreq(i.guild, freqs, i.user.id);
          await log(i.guild, branded(i.guild, "Radio").setDescription(`\u{1F4FB} ${i.user} a chang\xE9 la fr\xE9quence **${name}**.`));
          return i.editReply({ embeds: [ok(`Fr\xE9quence **${name}** \u2192 \`${i.options.getString("frequence")}\`. ${X(i.guildId).radio.c ? "L'int\xE9gration est mise \xE0 jour et les employ\xE9s sont pr\xE9venus." : "Publie l'int\xE9gration avec `/radio publier`."}`)] });
        } catch (e) {
          return i.editReply({ embeds: [err(e.message)] });
        }
      }
    };
    var reglementCmd = {
      prefix: "regl",
      data: new SlashCommandBuilder().setName("reglement").setDescription("Publier le r\xE8glement (\xE0 modifier sur le site)").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).addChannelOption((o) => o.setName("salon").setDescription("Salon (vide = celui d\xE9j\xE0 utilis\xE9)").addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)),
      async execute(i) {
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        try {
          const r = await publish(i.guild, "reglement", i.options.getChannel("salon")?.id || X(i.guildId).reglement.c || i.channelId);
          return i.editReply({ embeds: [ok(`R\xE8glement ${r.edited ? "mis \xE0 jour" : "publi\xE9 et \xE9pingl\xE9"} dans ${r.channel}. Modifie-le sur le site (page \xAB Grille, radio & r\xE8glement \xBB) : le message se met \xE0 jour tout seul.`)] });
        } catch (e) {
          return i.editReply({ embeds: [err(e.message)] });
        }
      },
      async handleComponent(i) {
        const role = X(i.guildId).reglement.acceptRole;
        const r = role && i.guild.roles.cache.get(role);
        if (!r) return reply(i, err("Aucun r\xF4le n'est configur\xE9 pour l'acceptation du r\xE8glement."));
        if (i.member.roles.cache.has(r.id)) return reply(i, ok(`Tu as d\xE9j\xE0 accept\xE9 le r\xE8glement (r\xF4le ${r}).`));
        try {
          await i.member.roles.add(r, "R\xE8glement accept\xE9");
        } catch {
          return reply(i, err("Je n'arrive pas \xE0 te donner le r\xF4le (il est plus haut que le mien). Pr\xE9viens la direction."));
        }
        return reply(i, ok(`Merci ! Tu as accept\xE9 le r\xE8glement : r\xF4le ${r} donn\xE9.`));
      }
    };
    module2.exports = { reglementCmd, X, grilleEmbed, radioEmbed, publish, refresh, setFreq, grilleCmd, radioCmd };
  }
});

// src/utils/wide.js — intégrations plus larges : un pied de page « invisible » force la largeur maximale de Discord
(() => {
  try {
    const { EmbedBuilder } = require("discord.js");
    const PAD = "\u2800";
    const orig = EmbedBuilder.prototype.toJSON;
    if (orig.__wide) return;
    const wrapped = function (...a) {
      const j = orig.apply(this, a);
      try {
        // largeur d\xE9j\xE0 maximale avec une grande image ; option coup\xE9e sur le site
        if (j.image || globalThis.__tfWide === false) return j;
        const t = j.footer?.text || "";
        if (t.includes(PAD)) return j;
        const n = Math.max(0, 68 - Math.round([...t].length * 1.05));
        if (!n) return j;
        return { ...j, footer: { ...(j.footer || {}), text: t ? `${t}${" ".repeat(2)}${PAD.repeat(n)}` : PAD.repeat(n) } };
      } catch {
        return j;
      }
    };
    wrapped.__wide = true;
    EmbedBuilder.prototype.toJSON = wrapped;
  } catch (e) {
    console.warn("[int\xE9grations larges]", e.message);
  }
})();

// src/events/ready.js
var require_ready = __commonJS({
  "src/events/ready.js"(exports2, module2) {
    var { Events, ActivityType } = require("discord.js");
    async function registerCommands(guild, client) {
      const body = client.commands.map((c) => c.data.toJSON());
      await guild.commands.set(body).catch((e) => console.error(`[commandes] ${guild.name} :`, e.message));
    }
    module2.exports = {
      name: Events.ClientReady,
      once: true,
      registerCommands,
      async execute(client) {
        console.log(`\u2705 Connect\xE9 en tant que ${client.user.tag} sur ${client.guilds.cache.size} serveur(s)`);
        client.user.setActivity("/aide", { type: ActivityType.Watching });
        for (const guild of client.guilds.cache.values()) await registerCommands(guild, client);
        console.log(`\u2705 ${client.commands.size} commandes enregistr\xE9es`);
        if (!client.panel) client.panel = require_panel().start(client);
        for (const g of client.guilds.cache.values()) {
          await require_recover().recover(g).then((r) => {
            const t = require_recover().txt(r);
            if (t) console.log(`\u{1F504} R\xE9cup\xE9r\xE9 depuis Discord (${g.name}) : ${t}`);
          }).catch((e) => console.error("[r\xE9cup\xE9ration]", e.message));
        }
        require_bridge().start(client);
        const { tick } = require_blanchiment();
        const run = () => tick(client).catch((e) => console.error("[blanchiment]", e.message));
        run();
        setInterval(run, 60 * 1e3);
      }
    };
  }
});

// src/events/guildCreate.js
var require_guildCreate = __commonJS({
  "src/events/guildCreate.js"(exports2, module2) {
    var { Events } = require("discord.js");
    var { registerCommands } = require_ready();
    module2.exports = {
      name: Events.GuildCreate,
      async execute(guild, client) {
        console.log(`\u2795 Ajout\xE9 sur ${guild.name}`);
        await registerCommands(guild, client);
      }
    };
  }
});

// src/events/guildMemberAdd.js
var require_guildMemberAdd = __commonJS({
  "src/events/guildMemberAdd.js"(exports2, module2) {
    var { Events, time } = require("discord.js");
    var db = require_db();
    var { base } = require_embed();
    var { log } = require_logs();
    var { sendWelcome, sendWelcomeDM } = require_welcome();
    module2.exports = {
      name: Events.GuildMemberAdd,
      async execute(member) {
        const cfg = db.get(member.guild.id);
        for (const roleId of cfg.autoroles) {
          await member.roles.add(roleId, "R\xF4le automatique").catch((e) => console.warn("[autor\xF4le]", e.message));
        }
        if (cfg.welcome.enabled) {
          await sendWelcome(member).catch((e) => console.error("[accueil]", e));
          await sendWelcomeDM(member);
        }
        await log(
          member.guild,
          base(member.guild).setAuthor({ name: "Nouveau membre", iconURL: member.user.displayAvatarURL() }).setDescription(`\u{1F4E5} ${member} (**${member.user.username}**) a rejoint le serveur.`).addFields({ name: "Compte cr\xE9\xE9", value: time(member.user.createdAt, "R"), inline: true }, { name: "ID", value: member.id, inline: true })
        );
      }
    };
  }
});

// src/events/guildMemberRemove.js
var require_guildMemberRemove = __commonJS({
  "src/events/guildMemberRemove.js"(exports2, module2) {
    var { Events } = require("discord.js");
    var db = require_db();
    var { base } = require_embed();
    var { log } = require_logs();
    var { sendGoodbye } = require_welcome();
    module2.exports = {
      name: Events.GuildMemberRemove,
      async execute(member) {
        if (member.partial) await member.fetch().catch(() => {
        });
        if (db.get(member.guild.id).goodbye.enabled) await sendGoodbye(member).catch((e) => console.error("[d\xE9part]", e));
        await log(
          member.guild,
          base(member.guild).setAuthor({ name: "D\xE9part", iconURL: member.user.displayAvatarURL() }).setDescription(`\u{1F4E4} **${member.user.username}** (${member.id}) a quitt\xE9 le serveur.`)
        );
      }
    };
  }
});

// src/events/interactionCreate.js
var require_interactionCreate = __commonJS({
  "src/events/interactionCreate.js"(exports2, module2) {
    var { Events, MessageFlags } = require("discord.js");
    var { err } = require_embed();
    module2.exports = {
      name: Events.InteractionCreate,
      async execute(interaction, client) {
        if (!interaction.inGuild()) return;
        try {
          if (interaction.isChatInputCommand()) {
            const cmd = client.commands.get(interaction.commandName);
            if (cmd) await cmd.execute(interaction, client);
            return;
          }
          if (interaction.isAutocomplete()) {
            const cmd = client.commands.get(interaction.commandName);
            if (cmd?.autocomplete) await cmd.autocomplete(interaction, client);
            return;
          }
          if (interaction.isButton() || interaction.isAnySelectMenu() || interaction.isModalSubmit()) {
            const prefix = interaction.customId.split(":")[0];
            const mod = client.prefixes.get(prefix);
            if (mod?.handleComponent) await mod.handleComponent(interaction, client);
          }
        } catch (e) {
          console.error("[interaction]", e);
          if (interaction.isAutocomplete()) return;
          const payload = { embeds: [err("Une erreur est survenue. V\xE9rifie les permissions du bot.")], flags: MessageFlags.Ephemeral };
          if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {
          });
          else await interaction.reply(payload).catch(() => {
          });
        }
      }
    };
  }
});

// src/events/messageCreate.js
var require_messageCreate = __commonJS({
  "src/events/messageCreate.js"(exports2, module2) {
    var { Events } = require("discord.js");
    var { onMessage } = require_dossier();
    module2.exports = {
      name: Events.MessageCreate,
      async execute(message) {
        await onMessage(message);
      }
    };
  }
});

// src/events/messageDelete.js
var require_messageDelete = __commonJS({
  "src/events/messageDelete.js"(exports2, module2) {
    var { Events } = require("discord.js");
    var { base } = require_embed();
    var { log } = require_logs();
    module2.exports = {
      name: Events.MessageDelete,
      async execute(message) {
        if (!message.guild || message.author?.bot) return;
        const content = message.content ? message.content.slice(0, 1e3) : "*contenu inconnu (message ancien)*";
        await log(
          message.guild,
          base(message.guild).setAuthor({ name: "Message supprim\xE9", iconURL: message.author?.displayAvatarURL() }).setDescription(`\u{1F5D1}\uFE0F Message de ${message.author ?? "inconnu"} supprim\xE9 dans ${message.channel}

${content}`)
        );
      }
    };
  }
});

// src/events/messageUpdate.js
var require_messageUpdate = __commonJS({
  "src/events/messageUpdate.js"(exports2, module2) {
    var { Events } = require("discord.js");
    var { base } = require_embed();
    var { log } = require_logs();
    module2.exports = {
      name: Events.MessageUpdate,
      async execute(oldMsg, newMsg) {
        if (!newMsg.guild || newMsg.author?.bot) return;
        if (oldMsg.partial || oldMsg.content === newMsg.content) return;
        await log(
          newMsg.guild,
          base(newMsg.guild).setAuthor({ name: "Message modifi\xE9", iconURL: newMsg.author?.displayAvatarURL() }).setDescription(`\u270F\uFE0F ${newMsg.author} a modifi\xE9 [un message](${newMsg.url}) dans ${newMsg.channel}`).addFields(
            { name: "Avant", value: (oldMsg.content || "*vide*").slice(0, 1e3) },
            { name: "Apr\xE8s", value: (newMsg.content || "*vide*").slice(0, 1e3) }
          )
        );
      }
    };
  }
});

// src/registry.js
var require_registry = __commonJS({
  "src/registry.js"(exports2, module2) {
    module2.exports = {
      commands: [
        require_accueil(),
        require_aide(),
        require_annonce(),
        require_autorole(),
        require_blanchiment(),
        require_carte(),
        require_clear(),
        require_config(),
        require_depart(),
        require_dossier2(),
        require_entreprise(),
        require_logs2(),
        require_moderation(),
        require_moi(),
        require_ouverture(),
        require_paie2(),
        require_quota2(),
        require_recrutement(),
        require_rolemenu(),
        require_setup(),
        require_ticket(),
        require_ticket_config(),
        require_rh3().promotionCmd,
        require_rh3().avertCmd,
        require_invoices().cmd,
        require_infos().grilleCmd,
        require_infos().radioCmd,
        require_rh3().rehireCmd,
        require_infos().reglementCmd
      ],
      events: [
        require_channelDelete(),
        require_guildCreate(),
        require_guildMemberAdd(),
        require_guildMemberRemove(),
        require_interactionCreate(),
        require_messageCreate(),
        require_messageDelete(),
        require_messageUpdate(),
        require_ready(),
        require_rh3().memberUpdateEvent
      ]
    };
  }
});

// src/index.js
var require_src = __commonJS({
  "src/index.js"() {
    var fs = require("fs");
    var path = require("path");
    for (const dir of [path.dirname(require.main?.filename || __filename), path.join(__dirname, ".."), process.cwd()]) {
      const f = path.join(dir, ".env");
      if (fs.existsSync(f)) {
        require("dotenv").config({ path: f });
        break;
      }
    }
    var { Client, GatewayIntentBits, Partials, Collection } = require("discord.js");
    var TOKEN = process.env.TOKEN || process.env.DISCORD_TOKEN;
    if (!TOKEN || TOKEN.includes("colle_ton_token")) {
      console.error("\u274C Aucun token trouv\xE9. Ouvre le fichier .env et colle le token de ton bot apr\xE8s TOKEN=");
      process.exit(1);
    }
    var client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        // accueil / départ / autorôle
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
        // logs + transcripts de tickets
      ],
      partials: [Partials.Message, Partials.Channel, Partials.GuildMember]
    });
    client.commands = new Collection();
    client.prefixes = /* @__PURE__ */ new Map();
    var registry = require_registry();
    for (const cmd of registry.commands) {
      client.commands.set(cmd.data.name, cmd);
      for (const p of [].concat(cmd.prefix || [])) client.prefixes.set(p, cmd);
    }
    for (const ev of registry.events) {
      const run = (...args) => Promise.resolve(ev.execute(...args, client)).catch((e) => console.error(`[${ev.name}]`, e));
      if (ev.once) client.once(ev.name, run);
      else client.on(ev.name, run);
    }
    process.on("unhandledRejection", (e) => console.error("[erreur]", e));
    require_bridge().init().then(() => client.login(TOKEN)).catch((e) => {
      if (String(e.message).includes("disallowed intents"))
        console.error("\u274C Active \xAB Server Members Intent \xBB et \xAB Message Content Intent \xBB dans le Developer Portal (onglet Bot).");
      else if (String(e.message).toLowerCase().includes("token"))
        console.error("\u274C Token invalide. Recopie-le depuis le Developer Portal (onglet Bot \u2192 Reset Token).");
      else console.error("\u274C Connexion impossible :", e.message);
      process.exit(1);
    });
  }
});

// index.js
require_src();
