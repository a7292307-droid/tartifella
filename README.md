# 🧀 Site de gestion Tartifella

Site pour configurer le bot Discord Tartifella : identité, salons et rôles, accueil, tickets, carte, quotas, service, recrutement, annonces, ouverture, menu de rôles.
Hébergé sur **Render**, données dans **Supabase**, code sur **GitHub** (comme le site LSR).

Le site ne parle pas directement à Discord : il lit ce que le bot met dans Supabase et lui envoie ses demandes par Supabase. **Le bot doit être allumé** pour enregistrer ou publier.

## Mise en ligne (une seule fois)

### 1. Supabase
1. Sur [supabase.com](https://supabase.com), ouvre ton projet (celui de LSR convient) ou crée-en un.
2. **SQL Editor → New query** → colle tout `supabase.sql` → **Run**.
3. **Project Settings → API Keys** : note l'URL du projet et la **Secret key** (`sb_secret_…`).

### 2. Le bot
Dans les variables du bot (fichier `.env` ou Environment de l'hébergeur), ajoute :
```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SECRET_KEY=sb_secret_xxxxx
```
Au démarrage, la console du bot affiche `✅ Supabase : configuration … chargée` puis `🌐 Site de gestion : connecté via Supabase`.

### 3. GitHub
Crée un dépôt **privé** (ex. `site-tartifella`) et envoie ce dossier (`server.js`, `package.json`, `public/`, `supabase.sql`, `.env.example`, `.gitignore`, `README.md`).

### 4. Render
1. **New → Web Service** → choisis le dépôt GitHub.
2. **Language : Node** · Build Command : `npm install` · Start Command : `npm start`.
3. **Environment** : ajoute `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SITE_PASSWORD`, `SESSION_SECRET`.
4. **Deploy**. Chaque `git push` met le site à jour tout seul.

## En local
```bash
npm install
cp .env.example .env   # puis remplis-le
npm start              # http://localhost:5173
```
