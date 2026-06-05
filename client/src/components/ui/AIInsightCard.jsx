import React from 'react'
import { motion } from 'framer-motion'
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, ArrowRight } from 'lucide-react'
import { cn } from '../../utils/index.js'

const ICON_MAP = {
  insight: Sparkles,
  warning: AlertTriangle,
  tip: Lightbulb,
  trend: TrendingUp,
}

const STYLE_MAP = {
  insight: { bg: 'bg-primary-500/10', border: 'border-primary-500/20', text: 'text-primary-400', icon: 'text-primary-400' },
  warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', icon: 'text-amber-400' },
  tip: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: 'text-emerald-400' },
  trend: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', icon: 'text-cyan-400' },
}

export default function AIInsightCard({ type = 'insight', title, description, action, onAction, delay = 0 }) {
  const styles = STYLE_MAP[type]
  const Icon = ICON_MAP[type]

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={cn('p-4 rounded-xl border', styles.bg, styles.border)}
    >
      <div className="flex items-start gap-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', styles.bg, `border ${styles.border}`)}>
          <Icon size={15} className={styles.icon} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={cn('text-sm font-semibold mb-0.5', styles.text)}>{title}</p>
          <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
          {action && (
            <button
              onClick={onAction}
              className={cn('mt-2 flex items-center gap-1 text-xs font-medium', styles.text, 'hover:opacity-80 transition-opacity')}
            >
              {action} <ArrowRight size={11} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
