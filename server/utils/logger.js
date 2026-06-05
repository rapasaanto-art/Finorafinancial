const { config } = require('../config/env')

const LOG_LEVELS = { error: 0, warn: 1, info: 2, debug: 3 }
const CURRENT_LEVEL = config.is_production ? 1 : 3

function log(level, message, meta = null) {
  if (LOG_LEVELS[level] > CURRENT_LEVEL) return
  const ts = new Date().toISOString()
  const prefix = { error: '❌', warn: '⚠️ ', info: 'ℹ️ ', debug: '🔍' }[level]
  const base = `[${ts}] ${prefix} ${message}`
  if (meta) {
    level === 'error' ? console.error(base, meta) : console.log(base, meta)
  } else {
    level === 'error' ? console.error(base) : console.log(base)
  }
}

const logger = {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
}

module.exports = logger
