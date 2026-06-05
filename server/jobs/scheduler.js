const cron = require('node-cron')
const supabase = require('../database/supabase')
const { getFinancialAnalysis } = require('../ai/analyzer')
const { formatAmountNatural } = require('../ai/parser')
const logger = require('../utils/logger')

function getBot() {
  try { return require('../telegram/bot').getBot() } catch { return null }
}

async function sendTelegram(telegramId, message) {
  const bot = getBot()
  if (!bot || !telegramId) return
  try {
    await bot.telegram.sendMessage(String(telegramId), message, { parse_mode: 'Markdown' })
  } catch (err) {
    logger.warn(`Telegram send failed to ${telegramId}: ${err.message}`)
  }
}

// ── Daily Reminder Check (8 AM WIB = 01:00 UTC) ─────────────
async function checkReminders() {
  logger.info('[Cron] checkReminders running')
  const today  = new Date().toISOString().split('T')[0]
  const ahead3 = new Date(Date.now() + 3 * 86_400_000).toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('reminders')
    .select('*, users(telegram_id, name)')
    .eq('is_paid', false)
    .gte('due_date', today)
    .lte('due_date', ahead3)

  if (error) { logger.error('checkReminders error:', error); return }
  if (!data?.length) return

  for (const r of data) {
    if (!r.users?.telegram_id) continue
    const daysLeft = Math.ceil((new Date(r.due_date) - new Date()) / 86_400_000)
    const msg = daysLeft <= 0
      ? `⚠️ *Tagihan Jatuh Tempo Hari Ini!*\n\n📋 ${r.title}\n💰 ${r.amount ? formatAmountNatural(r.amount) : 'Cek nominal'}\n\nSegera lakukan pembayaran!`
      : `🔔 *Pengingat Tagihan*\n\n📋 ${r.title}\n💰 ${r.amount ? formatAmountNatural(r.amount) : '—'}\n📅 Jatuh tempo ${r.due_date} (${daysLeft} hari lagi)`
    await sendTelegram(r.users.telegram_id, msg)
  }
  logger.info(`[Cron] Sent ${data.length} reminder(s)`)
}

// ── Weekly Report (Monday 7 AM WIB = Mon 00:00 UTC) ─────────
async function sendWeeklyReports() {
  logger.info('[Cron] sendWeeklyReports running')

  const { data: users, error } = await supabase
    .from('users').select('id, name, telegram_id').not('telegram_id', 'is', null)

  if (error || !users?.length) return

  for (const user of users) {
    try {
      const analysis = await getFinancialAnalysis(user.id)
      const top = analysis.insights?.[0]
      const msg =
        `📊 *Laporan Mingguan Finora AI*\n\n` +
        `Hai ${user.name}! Ringkasan minggu ini:\n\n` +
        `💚 Pemasukan : ${formatAmountNatural(analysis.income || 0)}\n` +
        `❤️ Pengeluaran: ${formatAmountNatural(analysis.expense || 0)}\n` +
        `💙 Tabungan  : ${formatAmountNatural((analysis.income || 0) - (analysis.expense || 0))}\n` +
        `📈 Saving Rate: ${analysis.saving_rate}%\n` +
        `💯 Score      : ${analysis.score}/100\n\n` +
        (top ? `🤖 *AI Insight:*\n${top.title}\n_${top.description}_` : '')
      await sendTelegram(user.telegram_id, msg)
    } catch (err) {
      logger.warn(`Weekly report failed for ${user.id}: ${err.message}`)
    }
  }
  logger.info(`[Cron] Weekly reports sent to ${users.length} user(s)`)
}

// ── Budget Alert (every 4 hours) ─────────────────────────────
async function checkBudgetAlerts() {
  const { data, error } = await supabase
    .from('budgets')
    .select('*, users(telegram_id)')
    .not('users.telegram_id', 'is', null)

  if (error || !data?.length) return

  for (const b of data) {
    if (!b.users?.telegram_id) continue
    const pct = Number(b.limit_amount) > 0
      ? Math.round((Number(b.current_amount) / Number(b.limit_amount)) * 100)
      : 0
    if (pct < 80) continue

    const msg = pct >= 100
      ? `🚨 *Budget ${b.category} Terlampaui!*\nSudah ${pct}% dari limit ${formatAmountNatural(Number(b.limit_amount))}`
      : `⚠️ *Budget ${b.category} Hampir Habis!*\n${pct}% dari limit ${formatAmountNatural(Number(b.limit_amount))}`
    await sendTelegram(b.users.telegram_id, msg)
  }
}

function startCronJobs() {
  // Daily reminders: 8 AM WIB (01:00 UTC)
  cron.schedule('0 1 * * *', checkReminders)

  // Weekly report: Monday 7 AM WIB (00:00 UTC Monday)
  cron.schedule('0 0 * * 1', sendWeeklyReports)

  // Budget alerts: Every 4 hours
  cron.schedule('0 */4 * * *', checkBudgetAlerts)

  logger.info('[Cron] Jobs registered: reminders(daily), weekly-report(Mon), budget-alerts(4h)')
}

module.exports = { startCronJobs, checkReminders, sendWeeklyReports }
