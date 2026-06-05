import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, AlertTriangle, CheckCircle, Loader2, PieChart } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import Modal from '../components/ui/Modal.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import { useBudget } from '../hooks/useBudget.js'
import { formatCurrency, CATEGORY_CONFIG } from '../utils/index.js'
import toast from 'react-hot-toast'

const CATEGORIES = Object.entries(CATEGORY_CONFIG).map(([key, val]) => ({ key, ...val }))

export default function BudgetPage() {
  const { budgets, loading, error, refetch, create, remove } = useBudget()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ category: 'food', limit_amount: '', period: 'monthly' })
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const totalBudget = budgets.reduce((s, b) => s + Number(b.limit_amount), 0)
  const totalSpent  = budgets.reduce((s, b) => s + Number(b.current_amount), 0)
  const overBudget  = budgets.filter(b => Number(b.current_amount) >= Number(b.limit_amount))

  const getBarColor = (pct) => pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : 'success'

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.limit_amount) return toast.error('Masukkan nominal budget')
    setSaving(true)
    try {
      await create(form)
      setModalOpen(false)
      setForm({ category: 'food', limit_amount: '', period: 'monthly' })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus budget ini?')) return
    try { await remove(id) } catch (err) { toast.error(err.message) }
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div>
      <PageHeader
        title="Budget Planner"
        subtitle="Kontrol pengeluaran per kategori"
        actions={<button onClick={() => setModalOpen(true)} className="btn-primary"><Plus size={15} />Budget Baru</button>}
      />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total Budget', value: formatCurrency(totalBudget), color: 'text-slate-200' },
          { label: 'Total Dipakai', value: formatCurrency(totalSpent), color: 'text-amber-400' },
          { label: 'Sisa Budget', value: formatCurrency(Math.max(0, totalBudget - totalSpent)), color: 'text-emerald-400' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card p-4">
            <p className="text-xs text-slate-500 mb-1">{s.label}</p>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {overBudget.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 mb-4">
          <AlertTriangle size={16} className="text-rose-400 shrink-0" />
          <p className="text-sm text-rose-300">
            {overBudget.length} kategori melebihi budget: {overBudget.map(b => CATEGORY_CONFIG[b.category]?.label || b.category).join(', ')}
          </p>
        </motion.div>
      )}

      {loading ? <Loader className="py-16" text="Memuat budget..." /> :
       budgets.length === 0 ? (
        <EmptyState icon={PieChart} title="Belum ada budget" description="Buat budget untuk mengontrol pengeluaranmu"
          action={<button onClick={() => setModalOpen(true)} className="btn-primary">Buat Budget</button>} />
       ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {budgets.map((b, i) => {
            const cat = CATEGORY_CONFIG[b.category] || CATEGORY_CONFIG.other
            const pct = Number(b.limit_amount) > 0 ? Math.round((Number(b.current_amount) / Number(b.limit_amount)) * 100) : 0
            const isOver = pct >= 100
            const isWarn = pct >= 80

            return (
              <motion.div key={b.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className={`card p-5 ${isOver ? 'border-rose-500/30' : isWarn ? 'border-amber-500/30' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${cat.bg}`}>{cat.emoji}</div>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{cat.label}</p>
                      <p className="text-xs text-slate-500">{b.period === 'monthly' ? 'Per Bulan' : 'Per Minggu'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full
                      ${isOver ? 'bg-rose-500/15 text-rose-400' : isWarn ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                      {isOver ? <AlertTriangle size={11}/> : <CheckCircle size={11}/>}
                      {pct}%
                    </div>
                    <button onClick={() => handleDelete(b.id)} className="text-slate-600 hover:text-rose-400 transition-colors text-xs px-1">✕</button>
                  </div>
                </div>
                <ProgressBar value={pct} max={100} color={getBarColor(pct)} size="lg" />
                <div className="flex items-center justify-between mt-3 text-xs">
                  <span className="text-slate-400">{formatCurrency(Number(b.current_amount))} dipakai</span>
                  <span className="text-slate-500">dari {formatCurrency(Number(b.limit_amount))}</span>
                </div>
                {isOver && <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1"><AlertTriangle size={10}/>Melebihi {formatCurrency(Number(b.current_amount) - Number(b.limit_amount))}</p>}
              </motion.div>
            )
          })}
        </div>
       )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Budget Baru">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Kategori</label>
            <select value={form.category} onChange={set('category')} className="input">
              {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Limit Budget (Rp)</label>
            <input type="number" value={form.limit_amount} onChange={set('limit_amount')} placeholder="0" className="input" required min="1" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Periode</label>
            <select value={form.period} onChange={set('period')} className="input">
              <option value="monthly">Per Bulan</option>
              <option value="weekly">Per Minggu</option>
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <Loader2 size={14} className="animate-spin" /> : 'Buat Budget'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
