const budgetService = require('../services/budgetService')
const respond = require('../utils/respond')

const budgetController = {
  async getAll(req, res) {
    const budgets = await budgetService.getAll(req.user.id)
    return respond.ok(res, { budgets })
  },

  async getStatus(req, res) {
    const status = await budgetService.getStatus(req.user.id)
    return respond.ok(res, status)
  },

  async create(req, res) {
    const budget = await budgetService.create(req.user.id, req.body)
    return respond.created(res, { budget }, 'Budget created')
  },

  async update(req, res) {
    const budget = await budgetService.update(req.user.id, req.params.id, req.body)
    return respond.ok(res, { budget }, 'Budget updated')
  },

  async delete(req, res) {
    await budgetService.delete(req.user.id, req.params.id)
    return respond.ok(res, {}, 'Budget deleted')
  },
}

module.exports = budgetController
