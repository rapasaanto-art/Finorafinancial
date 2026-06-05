import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, ArrowLeftRight, BarChart3, PieChart,
  Target, FileText, Bell, Camera, Settings, Send,
  ChevronLeft, X, Zap, TrendingUp
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { cn } from '../../utils/index.js'

const NAV_ITEMS = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/transactions', icon: ArrowLeftRight, label: 'Transaksi' },
  { path: '/analytics', icon: BarChart3, label: 'Analitik AI' },
  { path: '/budget', icon: PieChart, label: 'Budget' },
  { path: '/goals', icon: Target, label: 'Target Nabung' },
  { path: '/reports', icon: FileText, label: 'Laporan' },
  { path: '/reminders', icon: Bell, label: 'Pengingat' },
  { path: '/ocr', icon: Camera, label: 'Scan Struk' },
  { path: '/telegram', icon: Send, label: 'Telegram Bot' },
  { path: '/settings', icon: Settings, label: 'Pengaturan' },
]

export default function Sidebar({ collapsed, onToggleCollapse, mobile, onClose }) {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <aside className={cn(
      'flex flex-col bg-[#111827] border-r border-white/[0.06] h-full transition-all duration-300',
      mobile ? 'w-72' : collapsed ? 'w-16' : 'w-64'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/[0.06] shrink-0">
        {(!collapsed || mobile) && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-accent-gradient flex items-center justify-center shrink-0">
              <TrendingUp size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight gradient-text">Finora AI</span>
          </div>
        )}
        {mobile ? (
          <button onClick={onClose} className="btn-ghost ml-auto">
            <X size={18} />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            className={cn('btn-ghost transition-all', collapsed && 'mx-auto')}
          >
            <ChevronLeft size={16} className={cn('transition-transform', collapsed && 'rotate-180')} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <div className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path
            return (
              <NavLink key={item.path} to={item.path} onClick={mobile ? onClose : undefined}>
                <motion.div
                  whileHover={{ x: 2 }}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative',
                    active
                      ? 'bg-primary-500/15 text-primary-400'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary-500 rounded-r-full"
                    />
                  )}
                  <item.icon size={18} className={cn(
                    'shrink-0 transition-colors',
                    active ? 'text-primary-400' : 'text-slate-500 group-hover:text-slate-300',
                    collapsed && !mobile && 'mx-auto'
                  )} />
                  {(!collapsed || mobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                  {active && (!collapsed || mobile) && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />
                  )}
                </motion.div>
              </NavLink>
            )
          })}
        </div>
      </nav>

      {/* User Profile */}
      {(!collapsed || mobile) && (
        <div className="p-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] transition-colors cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-accent-gradient flex items-center justify-center text-sm font-semibold text-white shrink-0">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-200 truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email || ''}</p>
            </div>
            <div className="dot-online shrink-0" />
          </div>
        </div>
      )}
    </aside>
  )
}
