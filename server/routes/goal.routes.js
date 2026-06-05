const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const authMiddleware = require('../middleware/auth')
const ctrl = require('../controllers/goalController')
const { validate, rules } = require('../validators')

const router = express.Router()
router.use(authMiddleware)

router.get('/',            asyncHandler(ctrl.getAll))
router.post('/', rules.goal.create, validate, asyncHandler(ctrl.create))
router.post('/:id/fund',   asyncHandler(ctrl.addFunds))
router.put('/:id',         asyncHandler(ctrl.update))
router.delete('/:id',      asyncHandler(ctrl.delete))

module.exports = router
