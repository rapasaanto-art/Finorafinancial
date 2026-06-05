const { config } = require('../config/env')
const logger = require('../utils/logger')

// ── Rule-based amount parser (no API needed) ──────────────────
function parseAmount(str) {
  str = String(str).toLowerCase().trim().replace(/,/g, '.')
  let multiplier = 1

  if (/jt|juta/.test(str)) {
    multiplier = 1_000_000
    str = str.replace(/jt|juta/g, '')
  } else if (/rb|ribu|k(?!\w)/.test(str)) {
    multiplier = 1_000
    str = str.replace(/rb|ribu|k(?!\w)/g, '')
  } else if (/m(?!\w)/.test(str) && !/makan|minum|motor|mall|mobil/.test(str)) {
    // Only treat standalone 'm' as million if not part of a word
    multiplier = 1_000_000
    str = str.replace(/\s*m\s*$/, '')
  }

  const num = parseFloat(str.replace(/[^0-9.]/g, ''))
  return isNaN(num) ? null : Math.round(num * multiplier)
}

// ── Category rules ────────────────────────────────────────────
const CATEGORY_RULES = [
  { pattern: /bakso|makan|nasi|sate|mie|warteg|warung|kfc|mcd|ayam|ikan|seafood|pizza|burger|coffee|kopi|boba|teh|juice|minum|cemilan|snack|indomie|sushi|steak|cafe|resto|lunch|dinner|breakfast|sarapan|siang|malam/, category: 'food' },
  { pattern: /grab|gojek|ojek|taksi|taxi|busway|mrt|lrt|krl|kereta|tiket|parkir|bensin|spbu|bbm|bus|angkot|motor|toll|tol|commute|transport/, category: 'transport' },
  { pattern: /netflix|spotify|youtube|disney|prime|hbo|vidio|steam|game|ml|mobile.legend|ff|free.fire|playstore|appstore|subscription|langganan|apple.one|google.one/, category: 'entertainment' },
  { pattern: /listrik|pln|air|pdam|wifi|internet|indihome|telkom|firstmedia|gas|pgn|tagihan|bill|iuran/, category: 'bills' },
  { pattern: /shopee|tokopedia|lazada|blibli|beli|belanja|mall|supermarket|alfamart|indomaret|grocery|pasar|toko/, category: 'shopping' },
  { pattern: /dokter|rs\b|rumah.sakit|klinik|apotek|obat|vitamin|bpjs|kesehatan|health|medical|check.up/, category: 'health' },
  { pattern: /sekolah|kuliah|kampus|kursus|buku|bimbel|edukasi|spp|uang.kuliah|training|seminar/, category: 'education' },
  { pattern: /gaji|salary|upah|honor|thr|bonus|income|penghasilan/, category: 'salary' },
  { pattern: /freelance|project|client|bayar.client|terima.bayaran|payment.received|dibayar/, category: 'freelance' },
  { pattern: /saham|reksa.dana|reksadana|crypto|bitcoin|eth|investasi|nabung/, category: 'investment' },
]

function detectCategory(text) {
  const lower = text.toLowerCase()
  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(lower)) return rule.category
  }
  return 'other'
}

function detectType(text) {
  const incomePattern = /gaji|masuk|dapet|terima|bayar\s+client|freelance|dibayar|income|pemasukan|salary|dapat|bonus|thr|dividen|transfer\s+masuk|receive/i
  return incomePattern.test(text) ? 'income' : 'expense'
}

function detectMerchant(text) {
  // Common merchant patterns
  const merchantPatterns = [
    /(?:di|at|from|@)\s+([A-Z][a-zA-Z\s]+)/,
    /(kopi\s+kenangan|starbucks|j\.?co|dunkin|mcdonalds|kfc|pizza\s+hut|indomaret|alfamart)/i,
    /(netflix|spotify|steam|tokopedia|shopee|gojek|grab)/i,
  ]
  for (const pattern of merchantPatterns) {
    const match = text.match(pattern)
    if (match) return match[1] || match[0]
  }
  return null
}

// ── AI Parsers ────────────────────────────────────────────────
const AI_PROMPT = `You are a financial transaction parser for Indonesian users.
Extract transaction data from natural language input.
Handle: typos, abbreviations, mixed Bahasa/English, informal numbers.
Numbers: 25k=25000, 100rb=100000, 2jt=2000000, 1.5jt=1500000, 3 juta=3000000.

Return ONLY valid JSON (no markdown, no explanation):
{
  "type": "expense" or "income",
  "amount": number in IDR,
  "category": "food|transport|entertainment|bills|shopping|health|education|salary|freelance|investment|other",
  "description": "clean description string",
  "merchant": "merchant name or null",
  "payment_method": "Cash|Transfer|QRIS|GoPay|OVO|Dana|Kartu Kredit or null",
  "confidence": 0-100,
  "needs_amount": true if amount is unclear/missing
}`

async function parseWithGemini(text) {
  const { GoogleGenerativeAI } = require('@google/generative-ai')
  const genAI = new GoogleGenerativeAI(config.ai.gemini_key)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
  const result = await model.generateContent(`${AI_PROMPT}\n\nInput: "${text}"`)
  const raw = result.response.text().trim().replace(/```json|```/g, '').trim()
  return JSON.parse(raw)
}

async function parseWithOpenAI(text) {
  const OpenAI = require('openai')
  const openai = new OpenAI({ apiKey: config.ai.openai_key })
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: AI_PROMPT },
      { role: 'user',   content: `Input: "${text}"` },
    ],
    temperature: 0.1,
    max_tokens: 250,
  })
  const raw = completion.choices[0].message.content.trim().replace(/```json|```/g, '').trim()
  return JSON.parse(raw)
}

// ── Main export ───────────────────────────────────────────────
async function parseTransactionText(text) {
  // Quick rule-based extraction (always runs)
  const quickAmount   = parseAmount(text)
  const quickCategory = detectCategory(text)
  const quickType     = detectType(text)
  const quickMerchant = detectMerchant(text)

  // Try AI enhancement
  if (config.ai.gemini_key || config.ai.openai_key) {
    try {
      const aiResult = config.ai.gemini_key
        ? await parseWithGemini(text)
        : await parseWithOpenAI(text)

      return {
        type:           aiResult.type           || quickType,
        amount:         aiResult.amount         || quickAmount || 0,
        category:       aiResult.category       || quickCategory,
        description:    aiResult.description    || text.trim(),
        merchant:       aiResult.merchant       || quickMerchant,
        payment_method: aiResult.payment_method || 'Cash',
        confidence:     aiResult.confidence     || 80,
        needs_amount:   aiResult.needs_amount   || false,
        parsed_by:      'ai',
      }
    } catch (err) {
      logger.warn(`AI parse failed (${err.message}), using rule-based fallback`)
    }
  }

  // Rule-based fallback
  return {
    type:           quickType,
    amount:         quickAmount || 0,
    category:       quickCategory,
    description:    text.trim(),
    merchant:       quickMerchant,
    payment_method: 'Cash',
    confidence:     quickAmount ? 65 : 40,
    needs_amount:   !quickAmount,
    parsed_by:      'rules',
  }
}

function formatAmountNatural(amount) {
  const n = Number(amount)
  if (n >= 1_000_000) return `Rp${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}jt`
  if (n >= 1_000)     return `Rp${Math.round(n / 1_000)}rb`
  return `Rp${n.toLocaleString('id-ID')}`
}

module.exports = { parseTransactionText, parseAmount, detectCategory, detectType, formatAmountNatural }
