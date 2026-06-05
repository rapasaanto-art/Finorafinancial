const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const authMiddleware = require('../middleware/auth')
const ctrl = require('../controllers/transactionController')
const { validate, rules } = require('../validators')

const router = express.Router()
router.use(authMiddleware)

router.get('/',             asyncHandler(ctrl.getAll))
router.get('/summary',      asyncHandler(ctrl.getSummary))
router.get('/trend',        asyncHandler(ctrl.getMonthlyTrend))
router.post('/ai-parse',    asyncHandler(ctrl.aiParse))
router.post('/bulk-delete', asyncHandler(ctrl.bulkDelete))
router.get('/:id',          asyncHandler(ctrl.getOne))
router.post('/',   rules.transaction.create, validate, asyncHandler(ctrl.create))
router.put('/:id',          asyncHandler(ctrl.update))
router.delete('/:id',       asyncHandler(ctrl.delete))

module.exports = router
