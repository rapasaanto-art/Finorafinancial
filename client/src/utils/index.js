import { format, formatDistanceToNow } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'

// Format currency to IDR
export function formatCurrency(amount, compact = false) {
  if (compact && Math.abs(amount) >= 1000000) {
    const val = amount / 1000000
    return `Rp${val % 1 === 0 ? val : val.toFixed(1)}jt`
  }
  if (compact && Math.abs(amount) >= 1000) {
    const val = amount / 1000
    return `Rp${val % 1 === 0 ? val : val.toFixed(0)}k`
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Format date
export function formatDate(date, fmt = 'dd MMM yyyy') {
  return format(new Date(date), fmt, { locale: idLocale })
}

export function formatRelativeDate(date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: idLocale })
}

// Parse amount from natural language
export function parseNaturalAmount(str) {
  str = str.toLowerCase().trim()
  let multiplier = 1

  if (str.includes('jt') || str.includes('juta') || str.includes('m')) {
    multiplier = 1000000
    str = str.replace(/jt|juta|m/g, '')
  } else if (str.includes('rb') || str.includes('ribu') || str.includes('k')) {
    multiplier = 1000
    str = str.replace(/rb|ribu|k/g, '')
  }

  const num = parseFloat(str.replace(/[^0-9.]/g, ''))
  if (isNaN(num)) return null
  return num * multiplier
}

// Category colors
export const CATEGORY_CONFIG = {
  food: { label: 'Makanan', color: '#f59e0b', emoji: '🍜', bg: 'bg-amber-500/15', text: 'text-amber-400' },
  transport: { label: 'Transportasi', color: '#06b6d4', emoji: '🚗', bg: 'bg-cyan-500/15', text: 'text-cyan-400' },
  entertainment: { label: 'Hiburan', color: '#8b5cf6', emoji: '🎬', bg: 'bg-violet-500/15', text: 'text-violet-400' },
  health: { label: 'Kesehatan', color: '#10b981', emoji: '💊', bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
  education: { label: 'Pendidikan', color: '#6366f1', emoji: '📚', bg: 'bg-primary-500/15', text: 'text-primary-400' },
  bills: { label: 'Tagihan', color: '#f43f5e', emoji: '📋', bg: 'bg-rose-500/15', text: 'text-rose-400' },
  subscription: { label: 'Subscription', color: '#ec4899', emoji: '🔄', bg: 'bg-pink-500/15', text: 'text-pink-400' },
  investment: { label: 'Investasi', color: '#22c55e', emoji: '📈', bg: 'bg-green-500/15', text: 'text-green-400' },
  salary: { label: 'Gaji', color: '#10b981', emoji: '💼', bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
  freelance: { label: 'Freelance', color: '#06b6d4', emoji: '💻', bg: 'bg-cyan-500/15', text: 'text-cyan-400' },
  business: { label: 'Bisnis', color: '#6366f1', emoji: '🏢', bg: 'bg-primary-500/15', text: 'text-primary-400' },
  shopping: { label: 'Belanja', color: '#f97316', emoji: '🛍️', bg: 'bg-orange-500/15', text: 'text-orange-400' },
  other: { label: 'Lainnya', color: '#64748b', emoji: '📌', bg: 'bg-slate-500/15', text: 'text-slate-400' },
}

export function getCategoryConfig(category) {
  return CATEGORY_CONFIG[category] || CATEGORY_CONFIG.other
}

// Class name helper
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

// Financial health score
export function calculateHealthScore(income, expense, savingsRate) {
  let score = 0
  if (savingsRate >= 30) score += 40
  else if (savingsRate >= 20) score += 30
  else if (savingsRate >= 10) score += 20
  else score += 10

  const ratio = expense / income
  if (ratio <= 0.5) score += 40
  else if (ratio <= 0.7) score += 30
  else if (ratio <= 0.9) score += 20
  else score += 5

  score += 20 // base
  return Math.min(100, score)
}

// Truncate text
export function truncate(str, n = 30) {
  return str?.length > n ? str.slice(0, n - 1) + '…' : str
}

// Debounce
export function debounce(fn, delay) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
