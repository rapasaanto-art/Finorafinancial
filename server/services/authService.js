const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const supabase = require('../database/supabase')
const { config } = require('../config/env')

function generateToken(userId) {
  return jwt.sign({ userId }, config.jwt.secret, { expiresIn: config.jwt.expires_in })
}

const authService = {
  async findByEmail(email) {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, password_hash, telegram_id, telegram_username, currency, language')
      .eq('email', email)
      .maybeSingle()
    if (error) throw error
    return data
  },

  async findById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, telegram_id, telegram_username, currency, language, onboarded, created_at')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async create({ name, email, password }) {
    const password_hash = await bcrypt.hash(password, 12)
    const { data, error } = await supabase
      .from('users')
      .insert({ name, email, password_hash })
      .select('id, name, email, currency, language, created_at')
      .single()
    if (error) throw error

    // Init gamification row (non-critical)
    await supabase.from('user_gamification').insert({ user_id: data.id }).catch(() => {})

    return data
  },

  async updateProfile(userId, updates) {
    const allowed = ['name', 'currency', 'language']
    const safe = Object.fromEntries(
      Object.entries(updates).filter(([k]) => allowed.includes(k))
    )
    const { data, error } = await supabase
      .from('users')
      .update(safe)
      .eq('id', userId)
      .select('id, name, email, telegram_id, currency, language')
      .single()
    if (error) throw error
    return data
  },

  async changePassword(userId, currentPassword, newPassword) {
    const { data: user } = await supabase
      .from('users').select('password_hash').eq('id', userId).single()
    const valid = await bcrypt.compare(currentPassword, user.password_hash)
    if (!valid) throw Object.assign(new Error('Current password incorrect'), { status: 400 })
    const password_hash = await bcrypt.hash(newPassword, 12)
    await supabase.from('users').update({ password_hash }).eq('id', userId)
  },

  verifyPassword: (plain, hash) => bcrypt.compare(plain, hash),
  generateToken,
}

module.exports = authService
