const authService = require('../services/authService')
const respond = require('../utils/respond')

const authController = {
  async register(req, res) {
    const { name, email, password } = req.body

    const existing = await authService.findByEmail(email)
    if (existing) return respond.error(res, 'Email already registered', 409)

    const user = await authService.create({ name, email, password })
    const token = authService.generateToken(user.id)

    return respond.created(res, { token, user }, 'Account created successfully')
  },

  async login(req, res) {
    const { email, password } = req.body

    const user = await authService.findByEmail(email)
    if (!user) return respond.unauthorized(res, 'Invalid email or password')

    const valid = await authService.verifyPassword(password, user.password_hash)
    if (!valid) return respond.unauthorized(res, 'Invalid email or password')

    const { password_hash, ...safeUser } = user
    const token = authService.generateToken(user.id)

    return respond.ok(res, { token, user: safeUser }, 'Login successful')
  },

  async getMe(req, res) {
    return respond.ok(res, { user: req.user })
  },

  async updateProfile(req, res) {
    const user = await authService.updateProfile(req.user.id, req.body)
    return respond.ok(res, { user }, 'Profile updated')
  },

  async changePassword(req, res) {
    const { current_password, new_password } = req.body
    if (!current_password || !new_password) {
      return respond.error(res, 'Both current and new password required')
    }
    if (new_password.length < 6) {
      return respond.error(res, 'New password must be at least 6 characters')
    }
    await authService.changePassword(req.user.id, current_password, new_password)
    return respond.ok(res, {}, 'Password changed')
  },
}

module.exports = authController
