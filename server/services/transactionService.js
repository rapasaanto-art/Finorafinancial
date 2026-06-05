const supabase = require('../database/supabase')

const transactionService = {
  async getAll(userId, filters = {}) {
    const { type, category, start_date, end_date, month, year, limit = 50, offset = 0 } = filters

    let q = supabase
      .from('transactions')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1)

    if (type) q = q.eq('type', type)
    if (category) q = q.eq('category', category)
    if (start_date) q = q.gte('transaction_date', start_date)
    if (end_date) q = q.lte('transaction_date', end_date)

    if (month && year) {
      const m = String(month).padStart(2, '0')
      const daysInMonth = new Date(year, month, 0).getDate()
      q = q
        .gte('transaction_date', `${year}-${m}-01`)
        .lte('transaction_date', `${year}-${m}-${daysInMonth}`)
    }

    const { data, error, count } = await q
    if (error) throw error
    return { transactions: data, total: count }
  },

  async getById(userId, id) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single()
    if (error) throw error
    return data
  },

  async create(userId, payload) {
    const { type, amount, description, category, merchant, payment_method, transaction_date, note, source } = payload
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        type,
        amount: Number(amount),
        description: description.trim(),
        category,
        merchant: merchant?.trim() || null,
        payment_method: payment_method || 'Cash',
        transaction_date: transaction_date || new Date().toISOString().split('T')[0],
        note: note?.trim() || null,
        source: source || 'manual',
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(userId, id, payload) {
    const allowed = ['type', 'amount', 'description', 'category', 'merchant', 'payment_method', 'transaction_date', 'note']
    const safe = Object.fromEntries(
      Object.entries(payload).filter(([k]) => allowed.includes(k))
    )
    if (safe.amount) safe.amount = Number(safe.amount)

    const { data, error } = await supabase
      .from('transactions')
      .update(safe)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()
    if (error) throw error
    if (!data) throw Object.assign(new Error('Transaction not found'), { status: 404 })
    return data
  },

  async delete(userId, id) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    if (error) throw error
  },

  async bulkDelete(userId, ids) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .in('id', ids)
      .eq('user_id', userId)
    if (error) throw error
  },

  async getSummary(userId, startDate, endDate) {
    const { data, error } = await supabase
      .from('transactions')
      .select('type, amount, category')
      .eq('user_id', userId)
      .gte('transaction_date', startDate)
      .lte('transaction_date', endDate)
    if (error) throw error

    const income = data.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
    const expense = data.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)

    const by_category = {}
    data.filter(t => t.type === 'expense').forEach(t => {
      by_category[t.category] = (by_category[t.category] || 0) + Number(t.amount)
    })

    return {
      income,
      expense,
      balance: income - expense,
      saving_rate: income > 0 ? Number(((income - expense) / income * 100).toFixed(1)) : 0,
      by_category,
      count: data.length,
    }
  },

  async getMonthlyTrend(userId, months = 6) {
    const results = []
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      const year = d.getFullYear()
      const month = d.getMonth() + 1
      const m = String(month).padStart(2, '0')
      const daysInMonth = new Date(year, month, 0).getDate()

      const { data } = await supabase
        .from('transactions')
        .select('type, amount')
        .eq('user_id', userId)
        .gte('transaction_date', `${year}-${m}-01`)
        .lte('transaction_date', `${year}-${m}-${daysInMonth}`)

      const income = (data || []).filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
      const expense = (data || []).filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
      results.push({ month: monthNames[month - 1], year, income, expense, saving: income - expense })
    }
    return results
  },
}

module.exports = transactionService
