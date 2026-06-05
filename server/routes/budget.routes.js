const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const authMiddleware = require('../middleware/auth')
const ctrl = require('../controllers/budgetController')
const { validate, rules } = require('../validators')

const router = express.Router()
router.use(authMiddleware)

router.get('/',         asyncHandler(ctrl.getAll))
router.get('/status',   asyncHandler(ctrl.getStatus))
router.post('/', rules.budget.create, validate, asyncHandler(ctrl.create))
router.put('/:id',      asyncHandler(ctrl.update))
router.delete('/:id',   asyncHandler(ctrl.delete))

module.exports = router
