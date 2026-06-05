import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Bell, CheckCircle, AlertTriangle, Loader2, Trash2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import Modal from '../components/ui/Modal.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import { useReminders } from '../hooks/useData.js'
import { formatCurrency, formatDate } from '../utils/index.js'
import toast from 'react-hot-toast'

export default function RemindersPage() {
  const { reminders, loading, error, refetch, create, markPaid, remove } = useReminders()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ title:'', amount:'', due_date:'', category:'bills', recurrence:'monthly' })
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('all')
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const today = new Date()
  const filtered = reminders.filter(r => {
    if (filter === 'unpaid') return !r.is_paid
    if (filter === 'paid')   return r.is_paid
    return true
  })

  const upcoming   = reminders.filter(r => !r.is_paid)
  const totalDue   = upcoming.reduce((s, r) => s + Number(r.amount || 0), 0)
  const overdue    = upcoming.filter(r => new Date(r.due_date) < today).length

  const getDaysInfo = (due) => {
    const diff = Math.ceil((new Date(due) - today) / 86400000)
    if (diff < 0)  return { label:`${Math.abs(diff)} hari lewat`, color:'text-rose-400',  bg:'bg-rose-500/10 border-rose-500/20' }
    if (diff === 0) return { label:'Jatuh tempo hari ini',         color:'text-amber-400', bg:'bg-amber-500/10 border-amber-500/20' }
    if (diff <= 3)  return { label:`${diff} hari lagi`,            color:'text-amber-400', bg:'bg-amber-500/10 border-amber-500/20' }
    return { label:`${diff} hari lagi`, color:'text-slate-400', bg:'bg-white/[0.04] border-white/[0.08]' }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await create(form)
      setModalOpen(false)
      setForm({ title:'', amount:'', due_date:'', category:'bills', recurrence:'monthly' })
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const handleMarkPaid = async (id) => {
    try { await markPaid(id) } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async (id) => {
    try { await remove(id) } catch (err) { toast.error(err.message) }
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div>
      <PageHeader
        title="Reminder Tagihan"
        subtitle={`${upcoming.length} belum dibayar · Total ${formatCurrency(totalDue)}`}
        actions={<button onClick={() => setModalOpen(true)} className="btn-primary"><Plus size={15}/>Tambah</button>}
      />

      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label:'Belum Dibayar', value:upcoming.length, color:'text-rose-400' },
          { label:'Total Tagihan', value:formatCurrency(totalDue,true), color:'text-amber-400' },
          { label:'Terlambat',     value:overdue, color:overdue>0?'text-rose-400':'text-emerald-400' },
        ].map((s,i) => (
          <motion.div key={s.label} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }} className="card p-4">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className={`text-xl font-bold mt-0.5 ${s.color}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {overdue > 0 && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 mb-4">
          <AlertTriangle size={16} className="text-rose-400 shrink-0"/>
          <p className="text-sm text-rose-300">{overdue} tagihan sudah melewati jatuh tempo.</p>
        </motion.div>
      )}

      <div className="flex items-center gap-2 mb-4">
        {['all','unpaid','paid'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${filter===f ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30':'btn-secondary'}`}>
            {f==='all'?'Semua':f==='unpaid'?'Belum Dibayar':'Sudah Dibayar'}
          </button>
        ))}
      </div>

      {loading ? <Loader className="py-12" text="Memuat pengingat..." /> :
       filtered.length === 0 ? (
        <EmptyState icon={Bell} title="Tidak ada pengingat" description="Tambah pengingat tagihan bulananmu" />
       ) : (
        <div className="space-y-3">
          {filtered.map((r, i) => {
            const d = getDaysInfo(r.due_date)
            return (
              <motion.div key={r.id} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.05 }}
                className={`card p-4 flex items-center gap-4 ${r.is_paid ? 'opacity-60':''}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${d.bg}`}>
                  <Bell size={16} className={r.is_paid ? 'text-emerald-400' : d.color}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-semibold ${r.is_paid ? 'line-through text-slate-500':'text-slate-200'}`}>{r.title}</p>
                    {r.is_paid && <span className="badge badge-income text-xs">Lunas</span>}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-slate-500">{formatDate(r.due_date)}</span>
                    {!r.is_paid && <span className={`text-xs font-medium ${d.color}`}>{d.label}</span>}
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-200 shrink-0">{r.amount ? formatCurrency(Number(r.amount)) : '—'}</p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {!r.is_paid && (
                    <button onClick={() => handleMarkPaid(r.id)} className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors">
                      <CheckCircle size={15}/>
                    </button>
                  )}
                  <button onClick={() => handleDelete(r.id)} className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-colors">
                    <Trash2 size={15}/>
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
       )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Pengingat">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Nama Tagihan *</label>
            <input value={form.title} onChange={set('title')} placeholder="Listrik, WiFi, Cicilan..." className="input" required/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Nominal</label>
              <input type="number" value={form.amount} onChange={set('amount')} placeholder="0" className="input" min="0"/>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Jatuh Tempo *</label>
              <input type="date" value={form.due_date} onChange={set('due_date')} className="input" required/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Kategori</label>
              <select value={form.category} onChange={set('category')} className="input">
                <option value="bills">Tagihan</option>
                <option value="subscription">Subscription</option>
                <option value="health">Kesehatan</option>
                <option value="education">Pendidikan</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Rekurensi</label>
              <select value={form.recurrence} onChange={set('recurrence')} className="input">
                <option value="once">Sekali</option>
                <option value="monthly">Bulanan</option>
                <option value="weekly">Mingguan</option>
                <option value="yearly">Tahunan</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <Loader2 size={14} className="animate-spin"/> : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
