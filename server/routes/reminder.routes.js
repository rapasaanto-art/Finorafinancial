const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const authMiddleware = require('../middleware/auth')
const supabase = require('../database/supabase')
const reminderService = require('../services/reminderService')
const respond = require('../utils/respond')
const { validate, rules } = require('../validators')

const router = express.Router()
router.use(authMiddleware)

router.get('/', asyncHandler(async (req, res) => {
  const reminders = await reminderService.getAll(req.user.id)
  return respond.ok(res, { reminders })
}))
router.post('/', rules.reminder.create, validate, asyncHandler(async (req, res) => {
  const reminder = await reminderService.create(req.user.id, req.body)
  return respond.created(res, { reminder })
}))
router.put('/:id/paid', asyncHandler(async (req, res) => {
  const reminder = await reminderService.markPaid(req.user.id, req.params.id)
  return respond.ok(res, { reminder })
}))
router.put('/:id', asyncHandler(async (req, res) => {
  const reminder = await reminderService.update(req.user.id, req.params.id, req.body)
  return respond.ok(res, { reminder })
}))
router.delete('/:id', asyncHandler(async (req, res) => {
  await reminderService.delete(req.user.id, req.params.id)
  return respond.ok(res, {}, 'Reminder deleted')
}))

module.exports = router
