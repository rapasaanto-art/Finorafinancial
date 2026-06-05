# 🚀 Finora AI — Panduan Deploy Lengkap

## ❗ Mengapa Netlify Saja Tidak Cukup

```
❌ SALAH:  Frontend (Netlify) ←→ Backend (Netlify) ← tidak support Express
✅ BENAR:  Frontend (Netlify/Vercel) ←→ Backend (Railway/Render) ←→ Supabase
```

Netlify **hanya bisa** host static files (HTML/CSS/JS).
Express backend **harus** di server Node.js terpisah.

---

## 🏗️ Arsitektur Deploy

```
User Browser
    ↕ HTTPS
┌─────────────────────┐
│  Frontend           │  ← Vercel/Netlify (free)
│  finora.vercel.app  │    Serve React build
└─────────────────────┘
    ↕ API calls ke VITE_API_URL
┌─────────────────────┐
│  Backend            │  ← Railway/Render (free tier)
│  api.railway.app    │    Node.js Express
└─────────────────────┘
    ↕ DB queries
┌─────────────────────┐
│  Database           │  ← Supabase (sudah cloud)
│  xxx.supabase.co    │    PostgreSQL
└─────────────────────┘
```

---

## 📋 STEP-BY-STEP DEPLOY

---

### STEP 1 — Push ke GitHub

```bash
# Buat repo baru di github.com, lalu:
cd finora-ai-v2
git init
git add .
git commit -m "feat: initial finora ai v2"
git remote add origin https://github.com/USERNAME/finora-ai.git
git push -u origin main
```

---

### STEP 2 — Deploy Backend ke Railway

**Railway** adalah platform terbaik untuk Node.js, ada free tier $5/bulan credit.

1. Buka **railway.app** → Sign up dengan GitHub
2. Klik **New Project** → **Deploy from GitHub repo**
3. Pilih repo `finora-ai`
4. Railway otomatis deteksi `railway.json` di root

**Set Environment Variables di Railway:**

Klik project → **Variables** → tambahkan semua ini:

```
NODE_ENV          = production
PORT              = 5000
CLIENT_URL        = https://finora-ai.vercel.app  ← URL frontend kamu nanti

SUPABASE_URL      = https://xxxx.supabase.co
SUPABASE_SERVICE_KEY = eyJ...
JWT_SECRET        = (generate: openssl rand -hex 32)

GEMINI_API_KEY    = AIza...
TELEGRAM_BOT_TOKEN = 1234:AAF...
```

5. Setelah deploy selesai, copy URL backend-nya, contoh:
   `https://finora-ai-production.up.railway.app`

6. **Test backend:**
   ```
   curl https://finora-ai-production.up.railway.app/health
   # Response: {"status":"ok","env":"production"}
   ```

---

### STEP 3 — Deploy Frontend ke Vercel

**Vercel** adalah platform terbaik untuk React/Vite, 100% free.

1. Buka **vercel.com** → Sign up dengan GitHub
2. Klik **Add New Project** → Import repo `finora-ai`
3. **Framework Preset:** Vite
4. **Root Directory:** `client`  ← PENTING!
5. **Build Command:** `npm run build`
6. **Output Directory:** `dist`

**Set Environment Variables di Vercel:**

```
VITE_API_URL = https://finora-ai-production.up.railway.app
```

⚠️ **PENTING:** Prefix `VITE_` wajib ada agar Vite expose ke browser!

7. Klik **Deploy**
8. Setelah deploy, copy URL frontend, contoh: `https://finora-ai.vercel.app`

**Update CLIENT_URL di Railway:**

Kembali ke Railway → Variables → update:
```
CLIENT_URL = https://finora-ai.vercel.app
```

Lalu **Redeploy** backend.

---

### STEP 4 — Alternatif: Deploy Frontend ke Netlify

Kalau tetap mau pakai Netlify:

1. Buka **netlify.com** → New site → Import from Git
2. **Base directory:** `client`
3. **Build command:** `npm run build`
4. **Publish directory:** `client/dist`

**Set Environment Variables di Netlify:**

Klik **Site Configuration** → **Environment Variables**:
```
VITE_API_URL = https://finora-ai-production.up.railway.app
```

5. Klik **Trigger Deploy**

---

### STEP 5 — Alternatif Backend: Render.com

Jika Railway tidak cocok, gunakan **Render.com** (free tier tersedia):

1. Buka **render.com** → New Web Service
2. Connect GitHub repo
3. **Root Directory:** `server`
4. **Build Command:** `npm install`
5. **Start Command:** `node server.js`
6. **Environment:** Node
7. Set semua env vars sama seperti Railway

---

### STEP 6 — Setup Telegram Webhook (Production)

Setelah backend live:

```bash
# Set webhook ke backend Railway/Render kamu
curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://finora-ai-production.up.railway.app/webhook/telegram"}'

# Verifikasi webhook aktif
curl "https://api.telegram.org/bot<TOKEN>/getWebhookInfo"
```

Tambahkan di `.env` Railway:
```
TELEGRAM_WEBHOOK_URL = https://finora-ai-production.up.railway.app
```

---

## 🔧 Troubleshooting

### ❌ "Failed to fetch" / Network Error di frontend

**Penyebab:** `VITE_API_URL` belum di-set atau salah.

**Fix:**
1. Cek Vercel/Netlify → Environment Variables
2. Pastikan value: `https://your-backend.railway.app` (TANPA trailing slash, TANPA /api)
3. Redeploy frontend setelah ubah env var

### ❌ CORS Error di browser

**Penyebab:** `CLIENT_URL` di Railway belum diupdate ke URL frontend production.

**Fix di Railway env vars:**
```
CLIENT_URL = https://finora-ai.vercel.app
```
Lalu redeploy backend.

### ❌ Backend Railway crash saat startup

**Penyebab:** Env var yang wajib belum di-set.

**Cek Railway logs:**
```
❌ FATAL: Missing required environment variables:
   • SUPABASE_URL
   • SUPABASE_SERVICE_KEY
```

**Fix:** Set semua variable yang hilang di Railway dashboard.

### ❌ Supabase connection failed

**Penyebab:** `SUPABASE_SERVICE_KEY` salah — pastikan pakai **service_role** key, bukan **anon** key.

Di Supabase: Settings → API → `service_role` (bukan `anon`).

### ❌ React Router 404 di Netlify/Vercel

**Penyebab:** SPA routing belum dikonfigurasi.

**Fix Netlify:** File `client/netlify.toml` sudah ada redirect `/* → /index.html`.

**Fix Vercel:** File `client/vercel.json` sudah ada rewrite config.

### ❌ Telegram bot tidak respon di production

**Penyebab:** Bot masih dalam mode polling, bukan webhook.

**Fix:** Set `TELEGRAM_WEBHOOK_URL` di Railway, lalu jalankan curl setWebhook di atas.

---

## ✅ Checklist Final Sebelum Launch

- [ ] Backend Railway/Render → `/health` endpoint response `{"status":"ok"}`
- [ ] Frontend Vercel/Netlify → bisa dibuka, halaman login muncul
- [ ] Register akun baru → berhasil masuk ke dashboard
- [ ] Tambah transaksi manual → muncul di list
- [ ] AI parse → ketik "makan 25rb" di input bar → ter-parse
- [ ] Telegram bot → `/start` dengan kode → akun terhubung
- [ ] CORS tidak ada error di browser console
- [ ] Supabase → data transaksi masuk ke tabel `transactions`

---

## 💰 Estimasi Biaya

| Service | Plan | Biaya |
|---------|------|-------|
| Vercel  | Hobby (free) | $0/bulan |
| Railway | Starter ($5 credit/bulan) | $0-5/bulan |
| Render  | Free tier | $0/bulan (spin down setelah 15 menit idle) |
| Supabase | Free tier (500MB, 2 projects) | $0/bulan |
| Netlify | Free tier (100GB bandwidth) | $0/bulan |

**Total minimum: $0/bulan** untuk scale kecil-menengah.

> ⚠️ Render free tier "spin down" jika tidak ada traffic selama 15 menit.
> Request pertama setelah idle bisa lambat ~30 detik.
> Gunakan Railway jika ingin always-on.
