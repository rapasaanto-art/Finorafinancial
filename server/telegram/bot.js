const { Telegraf, Markup } = require('telegraf')
const { config } = require('../config/env')
const logger = require('../utils/logger')
const supabase = require('../database/supabase')
const { parseTransactionText, formatAmountNatural } = require('../ai/parser')
const { getFinancialAnalysis } = require('../ai/analyzer')

let bot = null

async function getUserByTelegramId(telegramId) {
  const { data } = await supabase
    .from('users').select('*')
    .eq('telegram_id', String(telegramId))
    .maybeSingle()
  return data
}

async function requireUser(ctx) {
  const user = await getUserByTelegramId(ctx.from.id)
  if (!user) {
    await ctx.reply(
      '❌ Akun belum terhubung.\n\nBuka aplikasi Finora AI → Telegram Integration → klik "Buka Telegram Bot".'
    )
    return null
  }
  return user
}

function initTelegramBot() {
  if (!config.telegram.token) {
    logger.warn('Telegram bot disabled — TELEGRAM_BOT_TOKEN not set')
    return
  }

  bot = new Telegraf(config.telegram.token)

  // Error handler
  bot.catch((err, ctx) => {
    logger.error(`Telegram bot error for ${ctx.updateType}:`, err)
  })

  // /start — with optional deeplink userId
  bot.command('start', async (ctx) => {
    const [, userId] = ctx.message.text.split(' ')

    if (userId && userId.length > 8) {
      try {
        await supabase.from('users').update({
          telegram_id: String(ctx.from.id),
          telegram_username: ctx.from.username || null,
        }).eq('id', userId)

        await ctx.reply(
          `🎉 *Akun berhasil terhubung!*\n\nHai ${ctx.from.first_name}! Finora AI siap.\n\nCukup chat transaksimu:\n• "makan bakso 25rb"\n• "gaji masuk 5jt"\n• "bayar wifi 350rb"\n\nAI akan mencatat otomatis!`,
          {
            parse_mode: 'Markdown',
            ...Markup.keyboard([
              ['📊 Cek Saldo', '📈 Laporan Mingguan'],
              ['🤖 Analisa AI', '🎯 Target Nabung'],
              ['❓ Bantuan'],
            ]).resize(),
          }
        )
      } catch (err) {
        logger.error('Telegram link error:', err)
        await ctx.reply('❌ Kode tidak valid. Coba lagi dari aplikasi Finora AI.')
      }
    } else {
      await ctx.reply(
        `👋 Hai! Saya *Finora AI Bot*.\n\nUntuk menghubungkan akun, buka aplikasi Finora AI dan ikuti langkah di menu Telegram Integration.`,
        { parse_mode: 'Markdown' }
      )
    }
  })

  // /help
  bot.command('help', async (ctx) => {
    await ctx.reply(
      `🤖 *Finora AI — Panduan*\n\n*Cara catat transaksi:*\n• "makan bakso 25rb" → Pengeluaran\n• "gaji masuk 5jt" → Pemasukan\n• "bayar netflix 54k"\n• "ngopi 18k"\n\n*Commands:*\n/balance — Cek saldo bulan ini\n/report — Laporan & AI insights\n/goal — Target tabungan\n/analysis — Analisa keuangan\n/help — Panduan ini`,
      { parse_mode: 'Markdown' }
    )
  })

  // /balance
  bot.command('balance', async (ctx) => {
    const user = await requireUser(ctx)
    if (!user) return

    const now = new Date()
    const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    const { data: txs } = await supabase
      .from('transactions').select('type, amount')
      .eq('user_id', user.id).gte('transaction_date', startDate)

    const income  = (txs || []).filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
    const expense = (txs || []).filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
    const rate    = income > 0 ? ((income - expense) / income * 100).toFixed(1) : 0

    await ctx.reply(
      `📊 *Ringkasan ${now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}*\n\n` +
      `💚 Pemasukan : ${formatAmountNatural(income)}\n` +
      `❤️ Pengeluaran: ${formatAmountNatural(expense)}\n` +
      `💙 Saldo bersih: ${formatAmountNatural(income - expense)}\n` +
      `📈 Saving rate: ${rate}%`,
      { parse_mode: 'Markdown' }
    )
  })

  // /report
  bot.command('report', async (ctx) => {
    const user = await requireUser(ctx)
    if (!user) return

    await ctx.reply('⏳ Menganalisa keuanganmu...')

    try {
      const analysis = await getFinancialAnalysis(user.id)
      const top = analysis.insights?.[0]

      await ctx.reply(
        `📈 *Laporan Keuangan*\n\n` +
        `💯 Financial Score: ${analysis.score}/100\n` +
        `💚 Pemasukan : ${formatAmountNatural(analysis.income || 0)}\n` +
        `❤️ Pengeluaran: ${formatAmountNatural(analysis.expense || 0)}\n` +
        `📊 Saving Rate: ${analysis.saving_rate}%\n\n` +
        (top ? `🤖 *Insight:*\n${top.title}\n_${top.description}_` : ''),
        { parse_mode: 'Markdown' }
      )
    } catch (err) {
      logger.error('Bot report error:', err)
      await ctx.reply('❌ Gagal memuat laporan. Coba lagi nanti.')
    }
  })

  // /analysis
  bot.command('analysis', async (ctx) => {
    const user = await requireUser(ctx)
    if (!user) return

    await ctx.reply('⏳ AI sedang menganalisa...')

    try {
      const analysis = await getFinancialAnalysis(user.id)
      let msg = `🤖 *AI Financial Analysis*\n\n`
      analysis.insights?.forEach(ins => {
        const e = ins.type === 'warning' ? '⚠️' : ins.type === 'tip' ? '💡' : ins.type === 'trend' ? '📈' : '✨'
        msg += `${e} *${ins.title}*\n${ins.description}\n\n`
      })
      await ctx.reply(msg, { parse_mode: 'Markdown' })
    } catch (err) {
      await ctx.reply('❌ Gagal memuat analisa.')
    }
  })

  // /goal
  bot.command('goal', async (ctx) => {
    const user = await requireUser(ctx)
    if (!user) return

    const { data: goals } = await supabase
      .from('saving_goals').select('*').eq('user_id', user.id)

    if (!goals?.length) return ctx.reply('Belum ada target tabungan.\n\nBuat di aplikasi Finora AI → Target Tabungan.')

    let msg = '🎯 *Target Tabunganmu*\n\n'
    goals.forEach(g => {
      const pct = Math.round((Number(g.current_amount) / Number(g.target_amount)) * 100)
      const filled = Math.round(pct / 10)
      const bar = '█'.repeat(filled) + '░'.repeat(10 - filled)
      msg += `${g.icon} *${g.title}*\n${bar} ${pct}%\n${formatAmountNatural(Number(g.current_amount))} / ${formatAmountNatural(Number(g.target_amount))}\n\n`
    })
    await ctx.reply(msg, { parse_mode: 'Markdown' })
  })

  // ── Handle all text as transaction input ───────────────────
  bot.on('text', async (ctx) => {
    if (ctx.message.text.startsWith('/')) return

    const user = await requireUser(ctx)
    if (!user) return

    try {
      const parsed = await parseTransactionText(ctx.message.text)

      if (parsed.needs_amount || !parsed.amount) {
        return ctx.reply(`🤔 Berapa nominalnya?`, { reply_to_message_id: ctx.message.message_id })
      }

      await supabase.from('transactions').insert({
        user_id:          user.id,
        type:             parsed.type,
        amount:           parsed.amount,
        category:         parsed.category,
        description:      parsed.description,
        merchant:         parsed.merchant || null,
        payment_method:   parsed.payment_method || 'Cash',
        transaction_date: new Date().toISOString().split('T')[0],
        source:           'telegram',
      })

      const EMOJI = { food:'🍜', transport:'🚗', entertainment:'🎮', bills:'📋', shopping:'🛍️', health:'💊', education:'📚', salary:'💼', freelance:'💻', investment:'📈', other:'📌' }
      const emoji    = EMOJI[parsed.category] || '📌'
      const typeText = parsed.type === 'income' ? '💰 Pemasukan' : '💸 Pengeluaran'

      await ctx.reply(
        `${typeText} *${formatAmountNatural(parsed.amount)}* berhasil dicatat!\n\n` +
        `${emoji} ${parsed.description}` +
        (parsed.merchant ? `\n🏪 ${parsed.merchant}` : ''),
        { parse_mode: 'Markdown' }
      )
    } catch (err) {
      logger.error('Bot transaction error:', err)
      await ctx.reply('❌ Gagal memproses. Coba lagi.')
    }
  })

  // ── Photos → OCR hint ─────────────────────────────────────
  bot.on('photo', async (ctx) => {
    await ctx.reply('📷 Gunakan fitur *OCR Scanner* di dashboard untuk scan struk.', { parse_mode: 'Markdown' })
  })

  // ── Launch ────────────────────────────────────────────────
  if (config.is_production && config.telegram.webhook_url) {
    const webhookUrl = `${config.telegram.webhook_url}/webhook/telegram`
    bot.telegram.setWebhook(webhookUrl)
      .then(() => logger.info(`Telegram webhook set: ${webhookUrl}`))
      .catch(err => logger.error('Webhook setup failed:', err))
  } else {
    bot.launch()
      .then(() => logger.info('Telegram bot polling started'))
      .catch(err => logger.error('Bot launch failed:', err))

    process.once('SIGINT',  () => bot.stop('SIGINT'))
    process.once('SIGTERM', () => bot.stop('SIGTERM'))
  }
}

function getBot() { return bot }

module.exports = { initTelegramBot, getBot }
