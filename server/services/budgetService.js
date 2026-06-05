const supabase = require('../database/supabase')

const budgetService = {
  async getAll(userId) {
    const { data, error } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async create(userId, { category, limit_amount, period }) {
    const now = new Date()
    const { data, error } = await supabase
      .from('budgets')
      .insert({
        user_id: userId,
        category,
        limit_amount: Number(limit_amount),
        current_amount: 0,
        period: period || 'monthly',
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(userId, id, { limit_amount, category }) {
    const updates = {}
    if (limit_amount != null) updates.limit_amount = Number(limit_amount)
    if (category) updates.category = category

    const { data, error } = await supabase
      .from('budgets')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()
    if (error) throw error
    if (!data) throw Object.assign(new Error('Budget not found'), { status: 404 })
    return data
  },

  async delete(userId, id) {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    if (error) throw error
  },

  async syncCurrentAmount(userId, category) {
    // Recalculate current_amount from actual transactions this month
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const daysInMonth = new Date(year, now.getMonth() + 1, 0).getDate()

    const { data: txs } = await supabase
      .from('transactions')
      .select('amount')
      .eq('user_id', userId)
      .eq('category', category)
      .eq('type', 'expense')
      .gte('transaction_date', `${year}-${month}-01`)
      .lte('transaction_date', `${year}-${month}-${daysInMonth}`)

    const total = (txs || []).reduce((s, t) => s + Number(t.amount), 0)

    await supabase
      .from('budgets')
      .update({ current_amount: total })
      .eq('user_id', userId)
      .eq('category', category)
  },

  async getStatus(userId) {
    const budgets = await budgetService.getAll(userId)
    const over = budgets.filter(b => Number(b.current_amount) >= Number(b.limit_amount))
    const near = budgets.filter(b => {
      const pct = Number(b.current_amount) / Number(b.limit_amount)
      return pct >= 0.8 && pct < 1
    })
    return { budgets, over_budget: over, near_limit: near }
  },
}

module.exports = budgetService
