const { validateEnv, config } = require('./config/env')
validateEnv()

const express    = require('express')
const cors       = require('cors')
const helmet     = require('helmet')
const compression = require('compression')
const morgan     = require('morgan')
const rateLimit  = require('express-rate-limit')
const logger     = require('./utils/logger')
const errorHandler = require('./middleware/errorHandler')

const authRoutes        = require('./routes/auth.routes')
const transactionRoutes = require('./routes/transaction.routes')
const budgetRoutes      = require('./routes/budget.routes')
const goalRoutes        = require('./routes/goal.routes')
const reminderRoutes    = require('./routes/reminder.routes')
const reportRoutes      = require('./routes/report.routes')
const aiRoutes          = require('./routes/ai.routes')
const webhookRoutes     = require('./routes/webhook.routes')

const app = express()

// ── Trust proxy (required for Railway, Render, Heroku) ────────
app.set('trust proxy', 1)

// ── Security ──────────────────────────────────────────────────
app.use(helmet({ crossOriginEmbedderPolicy: false }))
app.use(compression())
if (config.is_development) app.use(morgan('dev'))
else app.use(morgan('combined'))

// ── CORS ──────────────────────────────────────────────────────
const allowedOrigins = [
  config.client_url,
  'http://localhost:5173',
  'http://localhost:3000',
].filter(Boolean)

app.use(cors({
  origin: (origin, cb) => {
    // Allow no-origin requests (mobile apps, Postman, cURL)
    if (!origin) return cb(null, true)
    // In development, allow all
    if (config.is_development) return cb(null, true)
    // In production, check allowedOrigins
    if (allowedOrigins.some(o => origin.startsWith(o))) return cb(null, true)
    logger.warn(`CORS blocked: ${origin}`)
    cb(new Error('Not allowed by CORS'))
  },
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','PATCH','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}))

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ── Rate limiting (production only) ───────────────────────────
if (config.is_production) {
  app.use('/api/', rateLimit({
    windowMs: config.rate_limit.window_ms,
    max:      config.rate_limit.max,
    standardHeaders: true,
    legacyHeaders:   false,
    message: { success: false, message: 'Too many requests. Try again later.' },
  }))
}

// ── Health check ──────────────────────────────────────────────
app.get('/health', (_, res) => res.json({
  status:    'ok',
  env:       config.node_env,
  timestamp: new Date().toISOString(),
  version:   process.env.npm_package_version || '2.0.0',
}))

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/budgets',      budgetRoutes)
app.use('/api/goals',        goalRoutes)
app.use('/api/reminders',    reminderRoutes)
app.use('/api/reports',      reportRoutes)
app.use('/api/ai',           aiRoutes)
app.use('/webhook',          webhookRoutes)

// ── 404 ───────────────────────────────────────────────────────
app.use('*', (req, res) =>
  res.status(404).json({ success: false, message: `${req.method} ${req.originalUrl} not found` })
)

// ── Error handler ─────────────────────────────────────────────
app.use(errorHandler)

// ── Start ─────────────────────────────────────────────────────
const server = app.listen(config.port, '0.0.0.0', () => {
  logger.info(`🚀 Finora AI running on port ${config.port} [${config.node_env}]`)
  logger.info(`🌐 Allowed origins: ${allowedOrigins.join(', ')}`)

  if (config.telegram.token) {
    const { initTelegramBot } = require('./telegram/bot')
    initTelegramBot()
  } else {
    logger.warn('Telegram bot disabled (no token set)')
  }

  const { startCronJobs } = require('./jobs/scheduler')
  startCronJobs()
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    logger.error(`Port ${config.port} already in use. Set different PORT in .env`)
    process.exit(1)
  }
  throw err
})

const shutdown = (signal) => {
  logger.info(`${signal} — shutting down gracefully`)
  server.close(() => { logger.info('Server closed'); process.exit(0) })
  setTimeout(() => process.exit(1), 10_000)
}
process.on('SIGINT',  () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection:', reason))
process.on('uncaughtException',  (err)    => { logger.error('Uncaught exception:', err); process.exit(1) })

module.exports = app
