const express = require('express')
const multer = require('multer')
const asyncHandler = require('../utils/asyncHandler')
const authMiddleware = require('../middleware/auth')
const ctrl = require('../controllers/aiController')

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/jpg']
    cb(null, allowed.includes(file.mimetype))
  },
})

const router = express.Router()
router.use(authMiddleware)

router.post('/parse',       asyncHandler(ctrl.parse))
router.get('/analysis',     asyncHandler(ctrl.getAnalysis))
router.get('/score',        asyncHandler(ctrl.getScore))
router.get('/insights',     asyncHandler(ctrl.getInsights))
router.post('/ocr',         upload.single('image'), asyncHandler(ctrl.scanReceipt))
router.post('/chat',        asyncHandler(ctrl.chat))

module.exports = router
