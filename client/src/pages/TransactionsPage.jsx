import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Search, Loader2, ArrowLeftRight } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import TransactionItem from '../components/transactions/TransactionItem.jsx'
import Modal from '../components/ui/Modal.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import { useTransactions } from '../hooks/useTransactions.js'
import { CATEGORY_CONFIG, formatCurrency } from '../utils/index.js'
import toast from 'react-hot-toast'

const CATEGORIES = Object.entries(CATEGORY_CONFIG).map(([key, val]) => ({ key, ...val }))
const EMPTY_FORM = { type: 'expense', amount: '', description: '', category: 'food', payment_method: 'Cash', merchant: '', transaction_date: new Date().toISOString().split('T')[0] }

export default function TransactionsPage() {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editTx, setEditTx] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const { transactions, total, loading, error, refetch, create, update, remove } = useTransactions({ limit: 100 })

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const filtered = transactions.filter(tx => {
    if (filterType !== 'all' && tx.type !== filterType) return false
    if (filterCategory !== 'all' && tx.category !== filterCategory) return false
    if (search && !tx.description?.toLowerCase().includes(search.toLowerCase()) &&
        !tx.merchant?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const openAdd = () => { setEditTx(null); setForm(EMPTY_FORM); setModalOpen(true) }
  const openEdit = (tx) => {
    setEditTx(tx)
    setForm({
      type: tx.type, amount: tx.amount, description: tx.description,
      category: tx.category, payment_method: tx.payment_method || 'Cash',
      merchant: tx.merchant || '', transaction_date: tx.transaction_date?.split('T')[0] || new Date().toISOString().split('T')[0]
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.amount || !form.description) return toast.error('Lengkapi field wajib')
    setSaving(true)
    try {
      if (editTx) {
        await update(editTx.id, { ...form, amount: Number(form.amount) })
      } else {
        await create({ ...form, amount: Number(form.amount) })
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus transaksi ini?')) return
    try { await remove(id) } catch (err) { toast.error(err.message) }
  }

  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div>
      <PageHeader
        title="Transaksi"
        subtitle={`${filtered.length} dari ${total} transaksi`}
        actions={<button onClick={openAdd} className="btn-primary"><Plus size={15} /> Tambah</button>}
      />

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4 mb-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari transaksi..." className="input pl-9" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {['all', 'income', 'expense'].map(t => (
              <button key={t} onClick={() => setFilterType(t)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${filterType === t ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30' : 'btn-secondary'}`}>
                {t === 'all' ? 'Semua' : t === 'income' ? 'Pemasukan' : 'Pengeluaran'}
              </button>
            ))}
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="input text-xs py-2 px-3 w-auto">
              <option value="all">Semua Kategori</option>
              {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </div>
        </div>
      </motion.div>

      {/* List */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
        {loading ? <Loader className="py-12" text="Memuat transaksi..." /> :
         filtered.length === 0 ? (
          <EmptyState icon={ArrowLeftRight} title="Tidak ada transaksi"
            description={search ? 'Tidak ada hasil pencarian' : 'Mulai ketik transaksi di bar bawah'}
          />
         ) : (
          <div className="divide-y divide-white/[0.05]">
            {filtered.map((tx, i) => (
              <TransactionItem key={tx.id} tx={tx} index={i} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </div>
         )}
      </motion.div>

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editTx ? 'Edit Transaksi' : 'Tambah Transaksi'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            {['expense', 'income'].map(t => (
              <button key={t} type="button" onClick={() => setForm(f => ({ ...f, type: t }))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${form.type === t ? (t === 'income' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30') : 'btn-secondary'}`}>
                {t === 'income' ? '+ Pemasukan' : '- Pengeluaran'}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Nominal (Rp) *</label>
            <input type="number" value={form.amount} onChange={set('amount')} placeholder="0" className="input" required min="1" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Deskripsi *</label>
            <input value={form.description} onChange={set('description')} placeholder="Makan bakso, bayar listrik..." className="input" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Kategori</label>
              <select value={form.category} onChange={set('category')} className="input">
                {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Metode</label>
              <select value={form.payment_method} onChange={set('payment_method')} className="input">
                {['Cash','Transfer','QRIS','GoPay','OVO','Dana','Kartu Kredit','ShopeePay'].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Merchant</label>
              <input value={form.merchant} onChange={set('merchant')} placeholder="Nama toko/merchant" className="input" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Tanggal</label>
              <input type="date" value={form.transaction_date} onChange={set('transaction_date')} className="input" />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 justify-center py-2.5">Batal</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center py-2.5">
              {saving ? <Loader2 size={14} className="animate-spin" /> : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
