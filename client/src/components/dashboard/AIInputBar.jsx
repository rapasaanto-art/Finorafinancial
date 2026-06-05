import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Send, Loader2, CheckCircle } from 'lucide-react'
import { aiApi, transactionsApi } from '../../api/index.js'
import { formatCurrency, getCategoryConfig } from '../../utils/index.js'
import toast from 'react-hot-toast'

export default function AIInputBar() {
  const [input, setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const [parsed, setParsed] = useState(null)
  const inputRef = useRef(null)

  const handleParse = async () => {
    if (!input.trim() || loading) return
    setLoading(true)
    try {
      const result = await aiApi.parse(input)
      if (result.needs_amount || !result.amount) {
        toast('Berapa nominalnya?', { icon: '🤔' })
        return
      }
      setParsed(result)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!parsed) return
    setLoading(true)
    try {
      await transactionsApi.create({
        type:            parsed.type,
        amount:          parsed.amount,
        category:        parsed.category,
        description:     parsed.description,
        merchant:        parsed.merchant,
        payment_method:  parsed.payment_method || 'Cash',
        source:          'ai',
      })
      const sign = parsed.type === 'income' ? '+' : '-'
      toast.success(`${sign}${formatCurrency(parsed.amount)} dicatat ke ${getCategoryConfig(parsed.category).label}`)
      setInput('')
      setParsed(null)
      inputRef.current?.focus()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      parsed ? handleSave() : handleParse()
    }
    if (e.key === 'Escape') { setParsed(null); setInput('') }
  }

  const catConfig = parsed ? getCategoryConfig(parsed.category) : null

  return (
    <div className="border-t border-white/[0.06] bg-[#111827]/90 backdrop-blur-md px-4 py-3">
      <AnimatePresence>
        {parsed && (
          <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:8 }}
            className="mb-3 flex items-center gap-3 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5">
            <span className="text-lg">{catConfig?.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`font-semibold text-sm ${parsed.type==='income'?'text-emerald-400':'text-rose-400'}`}>
                  {parsed.type==='income'?'+':'-'}{formatCurrency(parsed.amount)}
                </span>
                <span className={`badge ${catConfig?.bg} ${catConfig?.text} text-xs`}>{catConfig?.label}</span>
                <span className="text-slate-400 text-xs truncate">{parsed.description}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => { setParsed(null); inputRef.current?.focus() }} className="btn-ghost text-xs px-2 py-1">Edit</button>
              <button onClick={handleSave} disabled={loading} className="btn-primary text-xs px-3 py-1.5 gap-1.5">
                {loading ? <Loader2 size={12} className="animate-spin"/> : <CheckCircle size={12}/>} Simpan
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-primary-500/20 flex items-center justify-center shrink-0">
          <Sparkles size={14} className="text-primary-400"/>
        </div>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => { setInput(e.target.value); if (parsed) setParsed(null) }}
          onKeyDown={handleKeyDown}
          placeholder='Ketik transaksi: "makan bakso 25rb", "gaji masuk 5jt"...'
          className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 outline-none"
        />
        <button onClick={parsed ? handleSave : handleParse} disabled={!input.trim() || loading}
          className="btn-primary px-3 py-1.5 text-xs gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none shrink-0">
          {loading ? <Loader2 size={13} className="animate-spin"/> :
           parsed  ? <><CheckCircle size={13}/> Simpan</> :
                     <><Send size={13}/> Parse</>}
        </button>
      </div>
    </div>
  )
}
