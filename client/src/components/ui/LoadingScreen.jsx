import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp } from 'lucide-react'

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#0F172A] flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-accent-gradient flex items-center justify-center shadow-glow-primary">
            <TrendingUp size={24} className="text-white" />
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="absolute -inset-1 rounded-2xl border-2 border-transparent border-t-primary-500 border-r-primary-500/50"
          />
        </div>
        <div className="text-center">
          <p className="font-bold text-lg gradient-text">Finora AI</p>
          <p className="text-sm text-slate-500 mt-0.5">Loading your finances...</p>
        </div>
      </motion.div>
    </div>
  )
}
