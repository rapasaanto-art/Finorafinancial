import React from 'react'
import { motion } from 'framer-motion'
import { MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { formatCurrency, formatDate, getCategoryConfig, cn } from '../../utils/index.js'
import { useState } from 'react'

export default function TransactionItem({ tx, onEdit, onDelete, index = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const cat = getCategoryConfig(tx.category)

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="flex items-center gap-3 p-3.5 rounded-xl hover:bg-white/[0.03] transition-colors group relative"
    >
      {/* Category Icon */}
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0', cat.bg)}>
        {cat.emoji}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200 truncate">{tx.description}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={cn('text-xs', cat.text)}>{cat.label}</span>
          <span className="text-slate-600">·</span>
          <span className="text-xs text-slate-500">{formatDate(tx.transaction_date)}</span>
          {tx.merchant && (
            <>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-500 truncate">{tx.merchant}</span>
            </>
          )}
        </div>
      </div>

      {/* Amount */}
      <div className="text-right shrink-0">
        <p className={cn('text-sm font-semibold', tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400')}>
          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
        </p>
        {tx.payment_method && (
          <p className="text-xs text-slate-600 mt-0.5">{tx.payment_method}</p>
        )}
      </div>

      {/* Actions */}
      <div className="relative ml-1">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="opacity-0 group-hover:opacity-100 btn-ghost p-1.5 transition-opacity"
        >
          <MoreVertical size={14} />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-6 z-20 card py-1 w-36">
              <button
                onClick={() => { onEdit?.(tx); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
              >
                <Pencil size={12} /> Edit
              </button>
              <button
                onClick={() => { onDelete?.(tx.id); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 size={12} /> Hapus
              </button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  )
}
