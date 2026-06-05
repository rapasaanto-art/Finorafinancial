import React from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Brain } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
import PageHeader from '../components/ui/PageHeader.jsx'
import AIInsightCard from '../components/ui/AIInsightCard.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import { useAnalytics } from '../hooks/useAnalytics.js'
import { useMonthlyTrend, useTransactionSummary } from '../hooks/useTransactions.js'
import { formatCurrency, CATEGORY_CONFIG } from '../utils/index.js'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <p className="text-xs text-slate-400 mb-0.5">{payload[0]?.payload?.month || payload[0]?.payload?.day}</p>
      <p className="text-sm font-semibold text-slate-200">
        {typeof payload[0].value === 'number' && payload[0].value > 1000
          ? formatCurrency(payload[0].value, true)
          : `${payload[0].value}/100`}
      </p>
    </div>
  )
}

export default function AnalyticsPage() {
  const { analysis, loading: aiLoading, error: aiError } = useAnalytics()
  const { trend, loading: trendLoading } = useMonthlyTrend(6)
  const { summary, loading: summaryLoading } = useTransactionSummary('month')

  if (aiError) return <ErrorState message={aiError} />

  const score = analysis?.score || 0
  const byCategory = summary?.by_category || {}
  const totalExpense = summary?.expense || 0

  const categoryRows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, amount]) => {
      const cat = CATEGORY_CONFIG[key] || CATEGORY_CONFIG.other
      const pct = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0
      return { key, cat, amount, pct }
    })

  // Build weekly bar data from trend if available
  const weeklyData = trend.slice(-7).map(t => ({ day: t.month, amount: t.expense }))

  // Score trend from monthly data
  const scoreTrend = trend.map(t => ({
    month: t.month,
    score: t.income > 0 ? Math.min(100, Math.round(((t.income - t.expense) / t.income) * 100 + 50)) : 50
  }))

  const getBarColor = (pct) => pct >= 50 ? 'danger' : pct >= 30 ? 'warning' : 'primary'

  return (
    <div>
      <PageHeader title="Analitik AI" subtitle="Insights & analisa keuanganmu" />

      {/* Score Card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="card p-6 mb-4 bg-gradient-to-r from-primary-500/10 to-violet-500/10 border-primary-500/20">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Brain size={16} className="text-primary-400" />
              <span className="text-sm font-medium text-primary-400">Financial Health Score</span>
            </div>
            {aiLoading ? <div className="h-12 w-32 skeleton rounded-lg mt-2" /> : (
              <>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold gradient-text">{score}</span>
                  <span className="text-slate-400 mb-1">/100</span>
                </div>
                <p className="text-sm text-slate-400 mt-1">
                  {score >= 80 ? '🟢 Excellent' : score >= 60 ? '🟡 Good' : '🔴 Perlu Perhatian'}
                </p>
              </>
            )}
          </div>
          <div className="relative w-28 h-28">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
              <motion.circle cx="50" cy="50" r="40" fill="none" stroke="url(#scoreGrad)" strokeWidth="8"
                strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 40}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - score / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
              />
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold gradient-text">{score}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Pengeluaran per bulan */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Pengeluaran 6 Bulan</h3>
          {trendLoading ? <div className="h-44 skeleton rounded-xl" /> : trend.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-slate-500 text-sm">Belum ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={trend} barSize={28}>
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="expense" name="Pengeluaran" fill="#6366f1" opacity={0.85} radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Score Trend */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Tren Financial Score</h3>
          {trendLoading ? <div className="h-44 skeleton rounded-xl" /> : scoreTrend.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-slate-500 text-sm">Belum ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={scoreTrend}>
                <CartesianGrid stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} hide />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Category Breakdown */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-5 mb-4">
        <h3 className="text-sm font-semibold text-slate-200 mb-4">Breakdown per Kategori (Bulan Ini)</h3>
        {summaryLoading ? <Loader /> : categoryRows.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">Belum ada data pengeluaran</p>
        ) : (
          <div className="space-y-3">
            {categoryRows.map(({ key, cat, amount, pct }) => (
              <div key={key}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span>{cat.emoji}</span>
                    <span className="text-sm text-slate-300">{cat.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-200">{formatCurrency(amount)}</span>
                    <span className="text-xs text-slate-500 w-8 text-right">{pct}%</span>
                  </div>
                </div>
                <ProgressBar value={pct} max={100} color={getBarColor(pct)} />
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* AI Insights */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={15} className="text-primary-400" />
          <h3 className="text-sm font-semibold text-slate-200">AI Financial Insights</h3>
        </div>
        {aiLoading ? <Loader /> : !analysis?.insights?.length ? (
          <p className="text-sm text-slate-500 text-center py-4">Catat lebih banyak transaksi untuk mendapatkan AI insights</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {analysis.insights.map((ins, i) => <AIInsightCard key={i} {...ins} delay={i * 0.08} />)}
          </div>
        )}
      </motion.div>
    </div>
  )
}
