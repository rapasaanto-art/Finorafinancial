const supabase = require('../database/supabase')
const { config } = require('../config/env')
const logger = require('../utils/logger')

function calcScore(income, expense, savingRate) {
  let score = 30 // base
  if (savingRate >= 30) score += 40
  else if (savingRate >= 20) score += 28
  else if (savingRate >= 10) score += 16
  else score += 5

  const ratio = income > 0 ? expense / income : 1
  if (ratio <= 0.5)      score += 30
  else if (ratio <= 0.65) score += 22
  else if (ratio <= 0.8)  score += 14
  else if (ratio <= 0.95) score += 6

  return Math.min(100, Math.max(0, Math.round(score)))
}

function ruleBasedInsights(income, expense, savingRate, byCategory) {
  const insights = []
  const topCat = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]

  if (income === 0) {
    insights.push({ type: 'tip', title: 'Mulai Catat Pemasukan', description: 'Tambahkan sumber pemasukan untuk analisa yang lebih akurat.' })
    return insights
  }

  if (savingRate < 10) {
    insights.push({ type: 'warning', title: `Saving rate hanya ${savingRate}%`, description: `Target minimal 20%. Coba kurangi pengeluaran non-esensial sekitar Rp${Math.round((income * 0.2 - (income - expense)) / 1000)}rb/bulan.` })
  } else if (savingRate >= 30) {
    insights.push({ type: 'insight', title: `Saving rate ${savingRate}% — Excellent!`, description: 'Kamu menabung di atas rata-rata. Pertimbangkan untuk investasikan surplus dana.' })
  } else {
    insights.push({ type: 'insight', title: `Saving rate ${savingRate}%`, description: 'Kamu sudah menabung dengan baik. Tingkatkan sedikit lagi untuk mencapai excellent.' })
  }

  if (topCat) {
    const pct = Math.round((topCat[1] / expense) * 100)
    const catName = topCat[0]
    if (pct > 40) {
      insights.push({ type: 'warning', title: `${catName} menghabiskan ${pct}% pengeluaran`, description: `Pengeluaran ${catName} cukup dominan. Pertimbangkan untuk membuat budget khusus kategori ini.` })
    } else {
      insights.push({ type: 'insight', title: `Kategori terbesar: ${catName} (${pct}%)`, description: `Pengeluaran ${catName} masih dalam batas wajar di angka ${pct}%.` })
    }
  }

  if (savingRate >= 10) {
    const autoSave = Math.round(income * 0.2)
    insights.push({ type: 'tip', title: 'Otomatiskan tabungan 20%', description: `Sisihkan Rp${autoSave.toLocaleString('id-ID')} di awal bulan sebelum pengeluaran lainnya.` })
  }

  insights.push({ type: 'trend', title: 'Prediksi bulan depan', description: `Berdasarkan pola saat ini, perkiraan pengeluaran bulan depan sekitar Rp${Math.round(expense * 1.03).toLocaleString('id-ID')}.` })

  return insights
}

async function getFinancialAnalysis(userId) {
  // Get last 30 days
  const startDate = new Date(Date.now() - 30 * 86_400_000).toISOString().split('T')[0]

  const { data: transactions, error } = await supabase
    .from('transactions')
    .select('type, amount, category, description, transaction_date')
    .eq('user_id', userId)
    .gte('transaction_date', startDate)

  if (error) throw error

  if (!transactions?.length) {
    return {
      score: 50,
      insights: [{ type: 'tip', title: 'Mulai catat transaksi', description: 'Catat minimal 7 hari transaksi untuk mendapatkan analisa AI yang akurat.' }],
      income: 0, expense: 0, saving_rate: 0,
    }
  }

  const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0)
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0)
  const savingRate = income > 0 ? Number(((income - expense) / income * 100).toFixed(1)) : 0
  const score = calcScore(income, expense, savingRate)

  const byCategory = {}
  transactions.filter(t => t.type === 'expense').forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + Number(t.amount)
  })

  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]

  // Try AI insights
  let insights = []

  if (config.ai.gemini_key || config.ai.openai_key) {
    try {
      const topCatStr = topCategory ? `${topCategory[0]} (Rp${topCategory[1].toLocaleString('id-ID')})` : 'N/A'
      const prompt = `Kamu adalah AI financial advisor untuk Indonesia.

Data keuangan 30 hari terakhir user:
- Total pemasukan: Rp${income.toLocaleString('id-ID')}
- Total pengeluaran: Rp${expense.toLocaleString('id-ID')}  
- Saving rate: ${savingRate}%
- Financial score: ${score}/100
- Kategori pengeluaran terbesar: ${topCatStr}

Berikan 3-4 insight finansial dalam Bahasa Indonesia yang personal, spesifik, dan actionable.
Return ONLY JSON array (no markdown):
[{"type":"warning|insight|tip|trend","title":"...","description":"..."}]`

      if (config.ai.gemini_key) {
        const { GoogleGenerativeAI } = require('@google/generative-ai')
        const genAI = new GoogleGenerativeAI(config.ai.gemini_key)
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
        const result = await model.generateContent(prompt)
        insights = JSON.parse(result.response.text().trim().replace(/```json|```/g, '').trim())
      } else {
        const OpenAI = require('openai')
        const openai = new OpenAI({ apiKey: config.ai.openai_key })
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }],
          temperature: 0.7, max_tokens: 600,
        })
        insights = JSON.parse(completion.choices[0].message.content.replace(/```json|```/g, '').trim())
      }
    } catch (err) {
      logger.warn(`AI analysis failed: ${err.message}. Using rule-based.`)
      insights = ruleBasedInsights(income, expense, savingRate, byCategory)
    }
  } else {
    insights = ruleBasedInsights(income, expense, savingRate, byCategory)
  }

  return { score, insights, income, expense, saving_rate: savingRate, top_category: topCategory }
}

module.exports = { getFinancialAnalysis }
