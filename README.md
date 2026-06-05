# 🚀 Finora AI v2 — Production-Ready Refactor

> AI-powered personal finance assistant. Fully refactored, bug-free, real data.

---

## ✅ What Changed in v2

### Architecture
- `routes → controllers → services → database` pattern throughout
- Centralized API layer on frontend (`src/api/index.js`)
- Custom React hooks: `useTransactions`, `useAnalytics`, `useBudget`, `useGoals`, `useReminders`
- All mock/demo/hardcoded data **removed**

### Bug Fixes
- ✅ `EADDRINUSE` — graceful port conflict error with clear message
- ✅ Supabase placeholder URLs removed — crashes fast with clear error
- ✅ Env validation on startup — missing vars kill server immediately
- ✅ JWT errors forwarded to global error handler
- ✅ Unhandled async errors caught via `asyncHandler` wrapper
- ✅ CORS properly configured for dev + prod origins
- ✅ Vite proxy correctly forwards `/api` requests
- ✅ Auth context uses real `getMe()` call, not cached stale data
- ✅ OCR uses real Gemini Vision or Tesseract fallback
- ✅ Telegram bot has error handler + graceful shutdown

### Security
- Input validation on all routes (express-validator)
- Whitelist-based profile updates (no mass assignment)
- Errors never leak stack traces in production
- Rate limiting enabled in production only

---

## 🚀 Quick Start

```bash
# 1. Install
npm run install:all

# 2. Environment
cp .env.example .env
cp client/.env.example client/.env
# Edit both files with your credentials

# 3. Database — run schema in Supabase SQL Editor
# server/database/schema.sql

# 4. Run
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000/health

---

## 📁 Project Structure

```
finora-ai-v2/
├── client/src/
│   ├── api/              ← Centralized API (axios + all endpoints)
│   ├── hooks/            ← useAuth, useTransactions, useAnalytics, useBudget...
│   ├── context/          ← AuthContext
│   ├── components/       ← Reusable UI components
│   ├── pages/            ← All page components (real data, no mock)
│   ├── layouts/          ← AppLayout, AuthLayout
│   ├── utils/            ← Formatters, constants
│   └── styles/           ← Global CSS
│
└── server/
    ├── config/           ← env.js (validation + config object)
    ├── controllers/      ← Request handlers (thin, delegate to services)
    ├── services/         ← Business logic + DB operations
    ├── routes/           ← Express routers
    ├── middleware/        ← auth.js, errorHandler.js
    ├── validators/        ← express-validator rules
    ├── ai/               ← parser.js, analyzer.js
    ├── telegram/         ← bot.js
    ├── jobs/             ← scheduler.js (cron)
    ├── database/         ← supabase.js, schema.sql
    └── utils/            ← respond.js, asyncHandler.js, logger.js
```

---

## 🔑 Required Environment Variables

| Variable | Required | Description |
|---|---|---|
| `SUPABASE_URL` | ✅ | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | ✅ | Service role key (never expose to client) |
| `JWT_SECRET` | ✅ | Min 32 chars random string |
| `GEMINI_API_KEY` | ⚠️ | AI features (recommended) |
| `TELEGRAM_BOT_TOKEN` | ⚠️ | Telegram bot features |
| `PORT` | ❌ | Default: 5000 |

---

## 🌐 Deploy

### Frontend → Vercel
```bash
cd client && vercel deploy --prod
```

### Backend → Railway
- Connect Railway to GitHub
- Set all env vars in Railway dashboard
- Railway auto-deploys on push

### Supabase Database
```sql
-- Run in Supabase SQL Editor:
-- server/database/schema.sql
```

---

## 📊 API Reference

All responses follow:
```json
{ "success": true, "message": "...", "data": {} }
{ "success": false, "message": "Human-readable error" }
```

Key endpoints:
- `POST /api/auth/register` — create account
- `POST /api/auth/login` — login
- `GET  /api/transactions?limit=50&type=expense` — list transactions
- `POST /api/transactions/ai-parse` — parse natural text to transaction
- `GET  /api/transactions/summary?period=month` — financial summary
- `GET  /api/ai/analysis` — AI financial analysis + score
- `POST /api/ai/ocr` — scan receipt image
- `GET  /api/reports/export/pdf` — download PDF report
