import React from 'react'
import { motion } from 'framer-motion'
import CountUp from 'react-countup'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '../../utils/index.js'

export default function MetricCard({ title, amount, change, changeLabel, icon: Icon, color = 'primary', delay = 0, isSavingRate = false }) {
  const colorMap = {
    primary: { bg:'bg-primary-500/15', text:'text-primary-400', border:'border-primary-500/20' },
    income:  { bg:'bg-emerald-500/15', text:'text-emerald-400', border:'border-emerald-500/20' },
    expense: { bg:'bg-rose-500/15',    text:'text-rose-400',    border:'border-rose-500/20' },
    cyan:    { bg:'bg-cyan-500/15',    text:'text-cyan-400',    border:'border-cyan-500/20' },
    violet:  { bg:'bg-violet-500/15',  text:'text-violet-400',  border:'border-violet-500/20' },
  }
  const c = colorMap[color] || colorMap.primary
  const isPositive = (change || 0) >= 0

  return (
    <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay, duration:0.4 }} className="metric-card card-hover">
      <div className="flex items-start justify-between">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', c.bg, `border ${c.border}`)}>
          <Icon size={18} className={c.text}/>
        </div>
        {change !== undefined && (
          <div className={cn('flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
            isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400')}>
            {isPositive ? <TrendingUp size={11}/> : <TrendingDown size={11}/>}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-slate-400 mb-1">{title}</p>
        <p className="text-2xl font-bold text-slate-100">
          {isSavingRate ? (
            <><CountUp start={0} end={Number(amount) || 0} duration={1.2} decimals={1} useEasing/>%</>
          ) : (
            <CountUp start={0} end={Number(amount) || 0} duration={1.5} separator="." prefix="Rp" useEasing/>
          )}
        </p>
        {changeLabel && <p className="text-xs text-slate-500 mt-1">{changeLabel}</p>}
      </div>
    </motion.div>
  )
}
