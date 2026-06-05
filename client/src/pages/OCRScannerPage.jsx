import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Camera, Upload, Loader2, CheckCircle, X, Sparkles, FileImage } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { aiApi, transactionsApi } from '../api/index.js'
import { formatCurrency, getCategoryConfig, CATEGORY_CONFIG } from '../utils/index.js'
import toast from 'react-hot-toast'

const CATEGORIES = Object.entries(CATEGORY_CONFIG).map(([key, val]) => ({ key, ...val }))

export default function OCRScannerPage() {
  const [file, setFile]         = useState(null)
  const [preview, setPreview]   = useState(null)
  const [scanning, setScanning] = useState(false)
  const [result, setResult]     = useState(null)
  const [editResult, setEditResult] = useState(null)
  const [saving, setSaving]     = useState(false)

  const onDrop = useCallback((accepted) => {
    const f = accepted[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null)
    setEditResult(null)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg','.jpeg','.png','.webp','.heic'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: (files) => {
      const err = files[0]?.errors[0]
      toast.error(err?.code === 'file-too-large' ? 'File terlalu besar (max 10MB)' : 'Format file tidak didukung')
    },
  })

  const handleScan = async () => {
    if (!file) return
    setScanning(true)
    try {
      const formData = new FormData()
      formData.append('image', file)
      const data = await aiApi.scanReceipt(formData)
      setResult(data)
      setEditResult({ ...data, description: data.description || data.merchant || 'Pembelian' })
      toast.success('Struk berhasil dibaca!')
    } catch (err) {
      toast.error(err.message || 'Gagal membaca struk')
    } finally {
      setScanning(false)
    }
  }

  const handleSave = async () => {
    if (!editResult) return
    setSaving(true)
    try {
      await transactionsApi.create({
        type:             editResult.type || 'expense',
        amount:           Number(editResult.total_amount),
        category:         editResult.category,
        description:      editResult.description,
        merchant:         editResult.merchant,
        transaction_date: editResult.date,
        source:           'ocr',
      })
      toast.success(`Transaksi ${formatCurrency(Number(editResult.total_amount))} disimpan!`)
      handleReset()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null); setPreview(null); setResult(null); setEditResult(null)
  }

  const cat = editResult ? getCategoryConfig(editResult.category) : null

  return (
    <div>
      <PageHeader title="OCR Scanner" subtitle="Scan struk & screenshot transaksi otomatis"/>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upload */}
        <div className="space-y-4">
          {!file ? (
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
              <div {...getRootProps()}
                className={`card p-10 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 min-h-[300px] text-center
                  ${isDragActive ? 'border-primary-500/50 bg-primary-500/5' : 'hover:border-white/[0.15] hover:bg-white/[0.02]'}`}>
                <input {...getInputProps()}/>
                <motion.div animate={isDragActive ? { scale:1.1 } : { scale:1 }}
                  className="w-16 h-16 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-5">
                  <Upload size={28} className="text-primary-400"/>
                </motion.div>
                <h3 className="text-base font-semibold text-slate-200 mb-2">
                  {isDragActive ? 'Drop disini!' : 'Upload Struk / Screenshot'}
                </h3>
                <p className="text-sm text-slate-500 mb-3">Drag & drop atau klik untuk pilih file</p>
                <p className="text-xs text-slate-600">JPG, PNG, WEBP · Max 10MB</p>
              </div>
              <div className="card p-4">
                <p className="text-xs font-medium text-slate-400 mb-3">Yang bisa di-scan:</p>
                <div className="grid grid-cols-2 gap-2">
                  {['🧾 Struk belanja','📱 Screenshot transfer','📄 Invoice / nota','🔖 Bukti QR payment'].map(t => (
                    <p key={t} className="text-xs text-slate-400">{t}</p>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} className="space-y-3">
              <div className="card p-3 relative">
                <img src={preview} alt="Preview" className="w-full rounded-xl object-contain max-h-72"/>
                <button onClick={handleReset}
                  className="absolute top-5 right-5 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80">
                  <X size={14}/>
                </button>
                <div className="flex items-center gap-2 mt-3 px-1">
                  <FileImage size={14} className="text-slate-400"/>
                  <span className="text-sm text-slate-400 truncate">{file.name}</span>
                  <span className="text-xs text-slate-600 ml-auto">{(file.size/1024).toFixed(0)} KB</span>
                </div>
              </div>
              <button onClick={handleScan} disabled={scanning}
                className="w-full btn-primary justify-center py-3.5 text-base gap-2 disabled:opacity-60">
                {scanning ? <><Loader2 size={18} className="animate-spin"/>Membaca struk...</> : <><Sparkles size={18}/>Scan dengan AI</>}
              </button>
              <AnimatePresence>
                {scanning && (
                  <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} className="card p-4">
                    <div className="space-y-2">
                      {['Memproses gambar...','Menjalankan OCR...','AI menganalisa transaksi...'].map((step,i) => (
                        <motion.div key={step} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.5 }}
                          className="flex items-center gap-2 text-xs text-slate-400">
                          <div className="w-3 h-3 border border-primary-500 border-t-transparent rounded-full animate-spin"/>
                          {step}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Result */}
        <div>
          {!result && !scanning && (
            <div className="card p-8 flex flex-col items-center justify-center min-h-[300px] text-center">
              <Camera size={40} className="text-slate-700 mb-4"/>
              <p className="text-slate-500 text-sm">Hasil scan akan muncul di sini</p>
            </div>
          )}

          {result && editResult && (
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-emerald-400"/>
                  <span className="text-sm font-medium text-emerald-400">Berhasil dibaca</span>
                </div>
                <span className="badge badge-income">Confidence: {result.confidence || 0}%</span>
              </div>

              <div className="card p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200">Verifikasi Hasil</h3>
                {result.items?.length > 0 && (
                  <div className="bg-white/[0.03] rounded-xl p-3">
                    <p className="text-xs text-slate-500 mb-2">Item Terdeteksi:</p>
                    <ul className="space-y-1">
                      {result.items.slice(0,6).map((item,i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-slate-500 shrink-0"/>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Merchant / Toko</label>
                  <input value={editResult.merchant || ''} onChange={e => setEditResult(r => ({ ...r, merchant:e.target.value }))} className="input"/>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Total (Rp)</label>
                    <input type="number" value={editResult.total_amount || ''} onChange={e => setEditResult(r => ({ ...r, total_amount:Number(e.target.value) }))} className="input"/>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Tanggal</label>
                    <input type="date" value={editResult.date || ''} onChange={e => setEditResult(r => ({ ...r, date:e.target.value }))} className="input"/>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Kategori</label>
                  <select value={editResult.category || 'other'} onChange={e => setEditResult(r => ({ ...r, category:e.target.value }))} className="input">
                    {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Deskripsi</label>
                  <input value={editResult.description || ''} onChange={e => setEditResult(r => ({ ...r, description:e.target.value }))} className="input"/>
                </div>
              </div>

              {/* Summary pill */}
              <div className={`card p-4 border ${cat?.border || 'border-white/[0.08]'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{cat?.emoji}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{editResult.merchant || 'Merchant'}</p>
                      <p className={`text-xs ${cat?.text}`}>{cat?.label}</p>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-rose-400">-{formatCurrency(Number(editResult.total_amount) || 0)}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={handleReset} className="btn-secondary flex-1 justify-center py-3"><X size={14}/>Batal</button>
                <button onClick={handleSave} disabled={saving || !editResult.total_amount} className="btn-primary flex-1 justify-center py-3 disabled:opacity-50">
                  {saving ? <Loader2 size={14} className="animate-spin"/> : <><CheckCircle size={14}/>Simpan</>}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
