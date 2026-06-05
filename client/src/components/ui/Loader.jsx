import React from 'react'
import { cn } from '../../utils/index.js'

export default function Loader({ className = '', size = 'md', text = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-6', className)}>
      <div className={cn('border-2 border-white/[0.1] border-t-primary-500 rounded-full animate-spin', sizes[size])} />
      {text && <p className="text-xs text-slate-500">{text}</p>}
    </div>
  )
}
