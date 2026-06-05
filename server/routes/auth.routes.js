const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const authMiddleware = require('../middleware/auth')
const authController = require('../controllers/authController')
const { validate, rules } = require('../validators')

const router = express.Router()

router.post('/register', rules.auth.register, validate, asyncHandler(authController.register))
router.post('/login',    rules.auth.login,    validate, asyncHandler(authController.login))
router.get('/me',        authMiddleware,                asyncHandler(authController.getMe))
router.put('/profile',   authMiddleware,                asyncHandler(authController.updateProfile))
router.put('/password',  authMiddleware,                asyncHandler(authController.changePassword))

module.exports = router
