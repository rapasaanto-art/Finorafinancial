const { parseTransactionText } = require('../ai/parser')
const { getFinancialAnalysis } = require('../ai/analyzer')
const { config } = require('../config/env')
const respond = require('../utils/respond')

const aiController = {
  async parse(req, res) {
    const { text } = req.body
    if (!text?.trim()) return respond.error(res, 'Text is required')
    const result = await parseTransactionText(text)
    return respond.ok(res, result)
  },

  async getAnalysis(req, res) {
    const analysis = await getFinancialAnalysis(req.user.id)
    return respond.ok(res, analysis)
  },

  async getScore(req, res) {
    const { score } = await getFinancialAnalysis(req.user.id)
    const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Improvement'
    return respond.ok(res, { score, label })
  },

  async getInsights(req, res) {
    const { insights } = await getFinancialAnalysis(req.user.id)
    return respond.ok(res, { insights })
  },

  async scanReceipt(req, res) {
    if (!req.file) return respond.error(res, 'Image file required')

    const buffer = req.file.buffer

    // Try Gemini Vision first (better for receipts)
    if (config.ai.gemini_key) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai')
        const genAI = new GoogleGenerativeAI(config.ai.gemini_key)
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

        const base64 = buffer.toString('base64')
        const mimeType = req.file.mimetype

        const prompt = `You are a receipt OCR parser. Extract transaction data from this receipt image.
Return ONLY valid JSON (no markdown):
{
  "merchant": "store name",
  "total_amount": number,
  "date": "YYYY-MM-DD or null",
  "category": "food|transport|shopping|bills|health|entertainment|other",
  "description": "brief description",
  "items": ["item1 - price", "item2 - price"],
  "confidence": 0-100
}`

        const result = await model.generateContent([
          prompt,
          { inlineData: { data: base64, mimeType } },
        ])
        const text = result.response.text().trim().replace(/```json|```/g, '').trim()
        const parsed = JSON.parse(text)

        return respond.ok(res, {
          ...parsed,
          type: 'expense',
          total_amount: Number(parsed.total_amount) || 0,
          date: parsed.date || new Date().toISOString().split('T')[0],
          parsed_by: 'gemini_vision',
        })
      } catch (e) {
        console.warn('Gemini Vision OCR failed, falling back to Tesseract:', e.message)
      }
    }

    // Fallback: Tesseract.js
    const Tesseract = require('tesseract.js')
    const { data: { text } } = await Tesseract.recognize(buffer, 'eng+ind', { logger: () => {} })

    // Simple regex extraction from OCR text
    const amountMatch = text.match(/(?:total|jumlah|bayar|payment|grand total)[:\s]*[Rp]?\s*([\d.,]+)/i)
    const total_amount = amountMatch
      ? Number(amountMatch[1].replace(/\./g, '').replace(',', '.'))
      : 0

    const dateMatch = text.match(/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/)
    const date = dateMatch
      ? new Date(dateMatch[0].replace(/(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/, '$3-$2-$1')).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]

    // Get merchant from first non-empty line
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
    const merchant = lines[0] || 'Unknown'

    return respond.ok(res, {
      merchant,
      total_amount,
      date,
      category: 'other',
      description: merchant,
      items: lines.slice(1, 6),
      type: 'expense',
      extracted_text: text.slice(0, 500),
      parsed_by: 'tesseract',
      confidence: text.length > 100 ? 70 : 40,
    })
  },

  async chat(req, res) {
    const { message } = req.body
    if (!message) return respond.error(res, 'Message required')

    // Try as transaction first
    const parsed = await parseTransactionText(message)

    if (parsed.amount && parsed.amount > 0 && !parsed.needs_amount) {
      return respond.ok(res, {
        type: 'transaction',
        parsed,
        reply: `${parsed.type === 'income' ? '💰 Pemasukan' : '💸 Pengeluaran'} Rp${parsed.amount.toLocaleString('id-ID')} berhasil diparse. Simpan?`,
      })
    }

    // Financial Q&A
    const { insights, score } = await getFinancialAnalysis(req.user.id)
    const top = insights?.[0]
    return respond.ok(res, {
      type: 'chat',
      reply: top
        ? `📊 Financial score kamu ${score}/100. ${top.title}: ${top.description}`
        : `Belum ada data yang cukup. Coba catat beberapa transaksi dulu!`,
    })
  },
}

module.exports = aiController
