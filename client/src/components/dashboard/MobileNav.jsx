import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, BarChart3, Target, Settings } from 'lucide-react'
import { cn } from '../../utils/index.js'

const MOBILE_NAV = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { path: '/transactions', icon: ArrowLeftRight, label: 'Transaksi' },
  { path: '/analytics', icon: BarChart3, label: 'Analitik' },
  { path: '/goals', icon: Target, label: 'Goals' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

export default function MobileNav() {
  return (
    <nav className="flex items-center bg-[#111827]/95 backdrop-blur-md border-t border-white/[0.06] pb-safe">
      {MOBILE_NAV.map(({ path, icon: Icon, label }) => (
        <NavLink key={path} to={path} className="flex-1">
          {({ isActive }) => (
            <div className={cn(
              'flex flex-col items-center gap-1 py-3 transition-colors',
              isActive ? 'text-primary-400' : 'text-slate-500'
            )}>
              <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </div>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
