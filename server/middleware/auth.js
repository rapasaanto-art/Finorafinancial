const jwt = require('jsonwebtoken')
const supabase = require('../database/supabase')
const respond = require('../utils/respond')
const { config } = require('../config/env')

/**
 * JWT Authentication Middleware
 * Attaches req.user on success.
 */
const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return respond.unauthorized(res, 'No token provided')
  }

  const token = authHeader.split(' ')[1]

  let decoded
  try {
    decoded = jwt.verify(token, config.jwt.secret)
  } catch (err) {
    return next(err) // Passes JsonWebTokenError or TokenExpiredError to errorHandler
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, email, telegram_id, telegram_username, currency, language, onboarded')
    .eq('id', decoded.userId)
    .single()

  if (error || !user) {
    return respond.unauthorized(res, 'User not found or token invalid')
  }

  req.user = user
  next()
}

module.exports = authMiddleware
