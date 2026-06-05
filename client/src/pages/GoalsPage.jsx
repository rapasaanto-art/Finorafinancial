import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Target, Loader2, Calendar, TrendingUp } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import Modal from '../components/ui/Modal.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import { useGoals } from '../hooks/useData.js'
import { formatCurrency } from '../utils/index.js'
import toast from 'react-hot-toast'

const GOAL_ICONS = ['💻','🏍️','🏠','✈️','🎓','🏥','💰','📱','🎮','🚗','💍','📷']
const COLORS = ['primary','income','cyan','violet']
const COLOR_MAP = {
  primary: { bar:'primary', bg:'bg-primary-500/10', border:'border-primary-500/20', text:'text-primary-400' },
  income:  { bar:'success', bg:'bg-emerald-500/10', border:'border-emerald-500/20', text:'text-emerald-400' },
  cyan:    { bar:'cyan',    bg:'bg-cyan-500/10',    border:'border-cyan-500/20',    text:'text-cyan-400' },
  violet:  { bar:'gradient',bg:'bg-violet-500/10',  border:'border-violet-500/20',  text:'text-violet-400' },
}

export default function GoalsPage() {
  const { goals, loading, error, refetch, create, addFunds, remove } = useGoals()
  const [modalOpen, setModalOpen] = useState(false)
  const [fundModal, setFundModal] = useState(null)
  const [fundAmount, setFundAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title:'', target_amount:'', deadline:'', icon:'💰', color:'primary' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await create(form)
      setModalOpen(false)
      setForm({ title:'', target_amount:'', deadline:'', icon:'💰', color:'primary' })
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const handleAddFund = async () => {
    if (!fundAmount || isNaN(fundAmount) || Number(fundAmount) <= 0) return toast.error('Masukkan nominal yang valid')
    try {
      await addFunds(fundModal.id, Number(fundAmount))
      setFundModal(null)
      setFundAmount('')
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus target ini?')) return
    try { await remove(id) } catch (err) { toast.error(err.message) }
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />

  const totalTarget = goals.reduce((s, g) => s + Number(g.target_amount), 0)
  const totalSaved  = goals.reduce((s, g) => s + Number(g.current_amount), 0)
  const completed   = goals.filter(g => g.is_completed).length

  return (
    <div>
      <PageHeader
        title="Target Tabungan"
        subtitle={`${goals.length} target · ${completed} tercapai`}
        actions={<button onClick={() => setModalOpen(true)} className="btn-primary"><Plus size={15}/>Target Baru</button>}
      />

      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label:'Total Target',    value:formatCurrency(totalTarget,true), color:'text-slate-200' },
          { label:'Total Tersimpan', value:formatCurrency(totalSaved,true),  color:'text-emerald-400' },
          { label:'Tercapai',        value:`${completed} goal`,              color:'text-primary-400' },
        ].map((s,i) => (
          <motion.div key={s.label} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }} className="card p-4">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className={`text-lg font-bold mt-0.5 ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {loading ? <Loader className="py-16" text="Memuat goals..." /> :
       goals.length === 0 ? (
        <EmptyState icon={Target} title="Belum ada target" description="Buat target tabungan pertamamu"
          action={<button onClick={() => setModalOpen(true)} className="btn-primary">Buat Target</button>} />
       ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map((g, i) => {
            const pct = Number(g.target_amount) > 0 ? Math.round((Number(g.current_amount) / Number(g.target_amount)) * 100) : 0
            const remaining = Number(g.target_amount) - Number(g.current_amount)
            const daysLeft = g.deadline ? Math.ceil((new Date(g.deadline) - new Date()) / 86400000) : null
            const monthlySave = daysLeft && daysLeft > 0 ? Math.ceil(remaining / (daysLeft / 30)) : null
            const c = COLOR_MAP[g.color] || COLOR_MAP.primary
            const isDone = g.is_completed || pct >= 100

            return (
              <motion.div key={g.id} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }}
                className={`card p-5 ${isDone ? 'border-emerald-500/30':''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${c.bg} border ${c.border}`}>{g.icon}</div>
                    <div>
                      <p className="font-semibold text-slate-200">{g.title}</p>
                      {isDone && <span className="text-xs text-emerald-400">✓ Tercapai!</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${c.text}`}>{pct}%</span>
                    <button onClick={() => handleDelete(g.id)} className="text-slate-600 hover:text-rose-400 text-xs px-1">✕</button>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                    <span>{formatCurrency(Number(g.current_amount))}</span>
                    <span>{formatCurrency(Number(g.target_amount))}</span>
                  </div>
                  <ProgressBar value={pct} max={100} color={isDone ? 'success' : c.bar} size="lg" />
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  {daysLeft !== null && (
                    <div className="bg-white/[0.03] rounded-xl p-2.5">
                      <div className="flex items-center gap-1 text-slate-500 mb-0.5"><Calendar size={10}/><span className="text-xs">Sisa waktu</span></div>
                      <p className="text-sm font-semibold text-slate-200">{daysLeft > 0 ? `${daysLeft} hari` : 'Lewat deadline'}</p>
                    </div>
                  )}
                  {monthlySave && !isDone && (
                    <div className="bg-white/[0.03] rounded-xl p-2.5">
                      <div className="flex items-center gap-1 text-slate-500 mb-0.5"><TrendingUp size={10}/><span className="text-xs">Nabung/bln</span></div>
                      <p className="text-sm font-semibold text-slate-200">{formatCurrency(monthlySave, true)}</p>
                    </div>
                  )}
                </div>

                {!isDone && (
                  <button onClick={() => setFundModal(g)} className="w-full btn-secondary justify-center text-sm py-2.5 hover:border-primary-500/40 hover:text-primary-400">
                    + Tambah Dana
                  </button>
                )}
              </motion.div>
            )
          })}
        </div>
       )}

      {/* New Goal Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Target Tabungan Baru">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Nama Target</label>
            <input value={form.title} onChange={set('title')} placeholder="Laptop, Motor, Liburan..." className="input" required />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-2">Ikon</label>
            <div className="flex flex-wrap gap-2">
              {GOAL_ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setForm(f => ({ ...f, icon: ic }))}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${form.icon === ic ? 'bg-primary-500/20 border border-primary-500/40' : 'bg-white/[0.04] hover:bg-white/[0.08]'}`}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Target (Rp)</label>
              <input type="number" value={form.target_amount} onChange={set('target_amount')} placeholder="0" className="input" required min="1" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Deadline</label>
              <input type="date" value={form.deadline} onChange={set('deadline')} className="input" />
            </div>
          </div>
          <div className="flex gap-2">
            {COLORS.map(c => {
              const cm = COLOR_MAP[c]
              return (
                <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${cm.bg} border ${form.color === c ? cm.border : 'border-transparent'} ${cm.text}`}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </button>
              )
            })}
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <Loader2 size={14} className="animate-spin"/> : 'Buat Target'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Funds Modal */}
      <Modal open={!!fundModal} onClose={() => { setFundModal(null); setFundAmount('') }} title={`Tambah Dana — ${fundModal?.title}`} size="sm">
        <div className="space-y-4">
          <div className="text-center py-3">
            <div className="text-4xl mb-2">{fundModal?.icon}</div>
            <p className="text-sm text-slate-400">Sisa: <span className="text-slate-200 font-semibold">{formatCurrency(fundModal ? Number(fundModal.target_amount) - Number(fundModal.current_amount) : 0)}</span></p>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Nominal (Rp)</label>
            <input type="number" value={fundAmount} onChange={e => setFundAmount(e.target.value)} placeholder="0" className="input" min="1" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[100000,250000,500000,1000000].map(a => (
              <button key={a} type="button" onClick={() => setFundAmount(String(a))}
                className={`flex-1 py-1.5 rounded-lg text-xs transition-all ${Number(fundAmount) === a ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30' : 'btn-secondary'}`}>
                {formatCurrency(a, true)}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setFundModal(null); setFundAmount('') }} className="btn-secondary flex-1 justify-center">Batal</button>
            <button onClick={handleAddFund} className="btn-primary flex-1 justify-center">Tambah Dana</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
