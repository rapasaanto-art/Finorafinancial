const supabase = require('../database/supabase')

const reminderService = {
  async getAll(userId) {
    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true })
    if (error) throw error
    return data
  },

  async create(userId, { title, amount, due_date, category, recurrence, notify_days_before }) {
    const { data, error } = await supabase
      .from('reminders')
      .insert({
        user_id: userId,
        title: title.trim(),
        amount: amount ? Number(amount) : null,
        due_date,
        category: category || 'bills',
        recurrence: recurrence || 'monthly',
        notify_days_before: notify_days_before || 3,
        is_paid: false,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(userId, id, updates) {
    const allowed = ['title', 'amount', 'due_date', 'category', 'recurrence', 'notify_days_before']
    const safe = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)))

    const { data, error } = await supabase
      .from('reminders')
      .update(safe)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()
    if (error) throw error
    if (!data) throw Object.assign(new Error('Reminder not found'), { status: 404 })
    return data
  },

  async markPaid(userId, id) {
    const { data, error } = await supabase
      .from('reminders')
      .update({ is_paid: true, paid_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(userId, id) {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    if (error) throw error
  },

  async getUpcoming(userId, daysAhead = 3) {
    const today = new Date().toISOString().split('T')[0]
    const future = new Date(Date.now() + daysAhead * 86400000).toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('reminders')
      .select('*, users(telegram_id, name)')
      .eq('is_paid', false)
      .gte('due_date', today)
      .lte('due_date', future)
    if (error) throw error
    return data
  },
}

module.exports = reminderService
