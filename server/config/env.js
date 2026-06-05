/**
 * Environment Configuration & Validation
 * Crashes server on startup if required vars are missing.
 */
require('dotenv').config()

const REQUIRED_VARS = ['SUPABASE_URL', 'SUPABASE_SERVICE_KEY', 'JWT_SECRET']
const OPTIONAL_VARS = ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'TELEGRAM_BOT_TOKEN', 'PORT']

function validateEnv() {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key])

  if (missing.length > 0) {
    console.error('\n❌ FATAL: Missing required environment variables:')
    missing.forEach((key) => console.error(`   • ${key}`))
    console.error('\nCopy .env.example to .env and fill in all required values.\n')
    process.exit(1)
  }

  // Warn about Supabase placeholder URLs from old code
  if (process.env.SUPABASE_URL?.includes('placeholder')) {
    console.error('❌ FATAL: SUPABASE_URL contains placeholder value. Set real URL.')
    process.exit(1)
  }

  const warnings = OPTIONAL_VARS.filter((key) => !process.env[key])
  if (warnings.length > 0) {
    console.warn('⚠️  Optional vars not set (some features disabled):')
    warnings.forEach((key) => console.warn(`   • ${key}`))
  }

  console.log('✅ Environment validated')
}

const config = {
  node_env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT) || 5000,
  client_url: process.env.CLIENT_URL || 'http://localhost:5173',

  supabase: {
    url: process.env.SUPABASE_URL,
    service_key: process.env.SUPABASE_SERVICE_KEY,
    anon_key: process.env.SUPABASE_ANON_KEY,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expires_in: process.env.JWT_EXPIRES_IN || '7d',
  },

  ai: {
    provider: process.env.AI_PROVIDER || 'gemini',
    gemini_key: process.env.GEMINI_API_KEY,
    openai_key: process.env.OPENAI_API_KEY,
  },

  telegram: {
    token: process.env.TELEGRAM_BOT_TOKEN,
    webhook_url: process.env.TELEGRAM_WEBHOOK_URL,
  },

  rate_limit: {
    window_ms: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  },

  is_production: process.env.NODE_ENV === 'production',
  is_development: process.env.NODE_ENV !== 'production',
}

module.exports = { config, validateEnv }
