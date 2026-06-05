import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Wallet, PieChart, Sparkles, ArrowRight, Activity } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart as RPieChart, Pie, Cell } from 'recharts'
import MetricCard from '../components/ui/MetricCard.jsx'
import AIInsightCard from '../components/ui/AIInsightCard.jsx'
import TransactionItem from '../components/transactions/TransactionItem.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { useTransactionSummary, useTransactions, useMonthlyTrend } from '../hooks/useTransactions.js'
import { useAnalytics } from '../hooks/useAnalytics.js'
import { formatCurrency, getCategoryConfig } from '../utils/index.js'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <p className="text-xs text-slate-400 mb-1">{payload[0]?.payload?.month}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="text-xs font-medium">
          {p.name}: {formatCurrency(p.value, true)}
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { summary, loading: summaryLoading, error: summaryError } = useTransactionSummary('month')
  const { trend, loading: trendLoading } = useMonthlyTrend(6)
  const { transactions, loading: txLoading } = useTransactions({ limit: 5 })
  const { analysis, loading: aiLoading } = useAnalytics()

  if (summaryError) return <ErrorState message={summaryError} />

  const byCategory = summary?.by_category || {}
  const categoryData = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([key, value]) => {
      const cat = getCategoryConfig(key)
      return { name: cat.label, value: Math.round((value / (summary?.expense || 1)) * 100), color: cat.color }
    })

  return (
    <div>
      <PageHeader title="Dashboard" subtitle={`${new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`} />

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {summaryLoading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="card h-28 skeleton" />)
        ) : (
          <>
            <MetricCard title="Saldo Bersih" amount={summary?.balance || 0} icon={Wallet} color="primary" delay={0} />
            <MetricCard title="Pemasukan" amount={summary?.income || 0} icon={TrendingUp} color="income" delay={0.05} />
            <MetricCard title="Pengeluaran" amount={summary?.expense || 0} icon={TrendingDown} color="expense" delay={0.1} />
            <MetricCard
              title="Saving Rate"
              amount={summary?.saving_rate || 0}
              icon={PieChart}
              color="violet"
              delay={0.15}
              isSavingRate
            />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Cashflow chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Cashflow 6 Bulan</h3>
              <p className="text-xs text-slate-500 mt-0.5">Pemasukan vs Pengeluaran</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />Masuk</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" />Keluar</span>
            </div>
          </div>
          {trendLoading ? <div className="h-48 skeleton rounded-xl" /> : trend.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">Belum ada data transaksi</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="incomeG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="income" name="Pemasukan" stroke="#10b981" strokeWidth={2} fill="url(#incomeG)" />
                <Area type="monotone" dataKey="expense" name="Pengeluaran" stroke="#f43f5e" strokeWidth={2} fill="url(#expenseG)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Category donut */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Kategori Terbesar</h3>
          {summaryLoading ? <div className="h-40 skeleton rounded-xl" /> : categoryData.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-slate-500 text-xs text-center">Belum ada pengeluaran</div>
          ) : (
            <>
              <div className="flex justify-center mb-4">
                <RPieChart width={140} height={140}>
                  <Pie data={categoryData} cx={65} cy={65} innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                    {categoryData.map((c, i) => <Cell key={i} fill={c.color} opacity={0.9} />)}
                  </Pie>
                </RPieChart>
              </div>
              <div className="space-y-1.5">
                {categoryData.map((c) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                      <span className="text-slate-400">{c.name}</span>
                    </div>
                    <span className="font-medium text-slate-300">{c.value}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Transactions + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Transaksi Terbaru</h3>
            <Link to="/transactions" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              Lihat Semua <ArrowRight size={12} />
            </Link>
          </div>
          {txLoading ? <Loader className="py-8" /> : transactions.length === 0 ? (
            <EmptyState title="Belum ada transaksi" description="Ketik transaksi di bawah untuk mulai mencatat" />
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {transactions.map((tx, i) => <TransactionItem key={tx.id} tx={tx} index={i} />)}
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={15} className="text-primary-400" />
            <h3 className="text-sm font-semibold text-slate-200">AI Insights</h3>
          </div>
          {aiLoading ? <Loader className="py-8" /> : !analysis?.insights?.length ? (
            <p className="text-xs text-slate-500 text-center py-4">Tambah transaksi untuk mendapatkan AI insights</p>
          ) : (
            <div className="space-y-3">
              {analysis.insights.slice(0, 3).map((ins, i) => (
                <AIInsightCard key={i} {...ins} delay={i * 0.08} />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
