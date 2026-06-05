const goalService = require('../services/goalService')
const respond = require('../utils/respond')

const goalController = {
  async getAll(req, res) {
    const goals = await goalService.getAll(req.user.id)
    return respond.ok(res, { goals })
  },

  async create(req, res) {
    const goal = await goalService.create(req.user.id, req.body)
    return respond.created(res, { goal }, 'Goal created')
  },

  async update(req, res) {
    const goal = await goalService.update(req.user.id, req.params.id, req.body)
    return respond.ok(res, { goal }, 'Goal updated')
  },

  async addFunds(req, res) {
    const { amount } = req.body
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return respond.error(res, 'Valid amount required')
    }
    const result = await goalService.addFunds(req.user.id, req.params.id, amount)
    return respond.ok(res, result, result.completed ? 'Goal achieved! 🎉' : 'Funds added')
  },

  async delete(req, res) {
    await goalService.delete(req.user.id, req.params.id)
    return respond.ok(res, {}, 'Goal deleted')
  },
}

module.exports = goalController
