const transactionService = require('../services/transactionService')
const budgetService = require('../services/budgetService')
const { parseTransactionText } = require('../ai/parser')
const respond = require('../utils/respond')

function getMonthRange() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const daysInMonth = new Date(year, now.getMonth() + 1, 0).getDate()
  return {
    start: `${year}-${month}-01`,
    end: `${year}-${month}-${daysInMonth}`,
  }
}

const transactionController = {
  async getAll(req, res) {
    const result = await transactionService.getAll(req.user.id, req.query)
    return respond.ok(res, result)
  },

  async getOne(req, res) {
    const tx = await transactionService.getById(req.user.id, req.params.id)
    if (!tx) return respond.notFound(res, 'Transaction not found')
    return respond.ok(res, { transaction: tx })
  },

  async getSummary(req, res) {
    const { period = 'month' } = req.query
    const now = new Date()
    let startDate, endDate

    if (period === 'week') {
      startDate = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]
      endDate = now.toISOString().split('T')[0]
    } else if (period === 'year') {
      startDate = `${now.getFullYear()}-01-01`
      endDate = `${now.getFullYear()}-12-31`
    } else {
      const r = getMonthRange()
      startDate = r.start
      endDate = r.end
    }

    const summary = await transactionService.getSummary(req.user.id, startDate, endDate)
    return respond.ok(res, { ...summary, period, start_date: startDate, end_date: endDate })
  },

  async getMonthlyTrend(req, res) {
    const { months = 6 } = req.query
    const trend = await transactionService.getMonthlyTrend(req.user.id, Number(months))
    return respond.ok(res, { trend })
  },

  async create(req, res) {
    const tx = await transactionService.create(req.user.id, req.body)
    // Sync budget current_amount in background (non-blocking)
    if (tx.type === 'expense') {
      budgetService.syncCurrentAmount(req.user.id, tx.category).catch(() => {})
    }
    return respond.created(res, { transaction: tx }, 'Transaction saved')
  },

  async aiParse(req, res) {
    const { text } = req.body
    if (!text?.trim()) return respond.error(res, 'Text is required')
    const parsed = await parseTransactionText(text)
    return respond.ok(res, parsed)
  },

  async update(req, res) {
    const tx = await transactionService.update(req.user.id, req.params.id, req.body)
    // Sync budgets after edit
    if (tx.type === 'expense') {
      budgetService.syncCurrentAmount(req.user.id, tx.category).catch(() => {})
    }
    return respond.ok(res, { transaction: tx }, 'Transaction updated')
  },

  async delete(req, res) {
    const tx = await transactionService.getById(req.user.id, req.params.id)
    if (!tx) return respond.notFound(res, 'Transaction not found')
    await transactionService.delete(req.user.id, req.params.id)
    if (tx.type === 'expense') {
      budgetService.syncCurrentAmount(req.user.id, tx.category).catch(() => {})
    }
    return respond.ok(res, {}, 'Transaction deleted')
  },

  async bulkDelete(req, res) {
    const { ids } = req.body
    if (!Array.isArray(ids) || ids.length === 0) {
      return respond.error(res, 'ids array required')
    }
    await transactionService.bulkDelete(req.user.id, ids)
    return respond.ok(res, {}, `${ids.length} transactions deleted`)
  },
}

module.exports = transactionController
