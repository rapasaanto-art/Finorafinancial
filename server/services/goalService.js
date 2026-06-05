const supabase = require('../database/supabase')

const goalService = {
  async getAll(userId) {
    const { data, error } = await supabase
      .from('saving_goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async create(userId, { title, target_amount, deadline, icon, color }) {
    const { data, error } = await supabase
      .from('saving_goals')
      .insert({
        user_id: userId,
        title: title.trim(),
        target_amount: Number(target_amount),
        current_amount: 0,
        deadline: deadline || null,
        icon: icon || '💰',
        color: color || 'primary',
        is_completed: false,
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(userId, id, updates) {
    const allowed = ['title', 'target_amount', 'deadline', 'icon', 'color']
    const safe = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)))
    if (safe.target_amount) safe.target_amount = Number(safe.target_amount)

    const { data, error } = await supabase
      .from('saving_goals')
      .update(safe)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()
    if (error) throw error
    if (!data) throw Object.assign(new Error('Goal not found'), { status: 404 })
    return data
  },

  async addFunds(userId, id, amount) {
    const { data: goal, error: fetchErr } = await supabase
      .from('saving_goals')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single()
    if (fetchErr || !goal) throw Object.assign(new Error('Goal not found'), { status: 404 })

    const newAmount = Math.min(Number(goal.target_amount), Number(goal.current_amount) + Number(amount))
    const is_completed = newAmount >= Number(goal.target_amount)

    const { data, error } = await supabase
      .from('saving_goals')
      .update({ current_amount: newAmount, is_completed })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return { goal: data, completed: is_completed }
  },

  async delete(userId, id) {
    const { error } = await supabase
      .from('saving_goals')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    if (error) throw error
  },
}

module.exports = goalService
