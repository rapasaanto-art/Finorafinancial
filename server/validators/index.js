const { body, param, query, validationResult } = require('express-validator')
const respond = require('../utils/respond')

/**
 * Run express-validator results and short-circuit on failure.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return respond.validationError(res, errors.array().map(e => ({ field: e.path, message: e.msg })))
  }
  next()
}

const rules = {
  auth: {
    register: [
      body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
      body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
      body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    ],
    login: [
      body('email').isEmail().normalizeEmail(),
      body('password').notEmpty().withMessage('Password required'),
    ],
  },

  transaction: {
    create: [
      body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
      body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
      body('description').trim().notEmpty().withMessage('Description required').isLength({ max: 255 }),
      body('category').trim().notEmpty().withMessage('Category required'),
    ],
  },

  budget: {
    create: [
      body('category').trim().notEmpty().withMessage('Category required'),
      body('limit_amount').isFloat({ min: 1 }).withMessage('Limit amount must be positive'),
      body('period').isIn(['weekly', 'monthly', 'yearly']).withMessage('Invalid period'),
    ],
  },

  goal: {
    create: [
      body('title').trim().notEmpty().withMessage('Title required').isLength({ max: 100 }),
      body('target_amount').isFloat({ min: 1 }).withMessage('Target amount must be positive'),
    ],
  },

  reminder: {
    create: [
      body('title').trim().notEmpty().withMessage('Title required'),
      body('due_date').isDate().withMessage('Valid due date required'),
    ],
  },
}

module.exports = { validate, rules }
