import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../utils/index.js'

export default function ProgressBar({ value, max = 100, color = 'primary', showLabel = false, size = 'md' }) {
  const pct = Math.min(100, (value / max) * 100)

  const colorMap = {
    primary: 'bg-primary-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    cyan: 'bg-cyan-500',
    gradient: 'bg-accent-gradient',
  }

  const sizeMap = {
    sm: 'h-1',
    md: 'h-1.5',
    lg: 'h-2.5',
  }

  return (
    <div className="w-full">
      <div className={cn('w-full bg-white/[0.06] rounded-full overflow-hidden', sizeMap[size])}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
          className={cn('h-full rounded-full', colorMap[color] || colorMap.primary)}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-slate-500 mt-1 text-right">{Math.round(pct)}%</p>
      )}
    </div>
  )
}
