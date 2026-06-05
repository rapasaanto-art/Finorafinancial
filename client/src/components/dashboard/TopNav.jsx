import React, { useState } from 'react'
import { Menu, Bell, Search, LogOut, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

export default function TopNav({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="h-16 bg-[#111827]/80 backdrop-blur-md border-b border-white/[0.06] flex items-center px-4 md:px-6 gap-4 shrink-0 sticky top-0 z-30">
      <button onClick={onMenuClick} className="lg:hidden btn-ghost p-2 -ml-1">
        <Menu size={20} />
      </button>

      {/* Search placeholder */}
      <div className="flex-1 max-w-md hidden md:flex items-center gap-2 bg-white/[0.04] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-slate-500 hover:border-white/[0.1] transition-colors cursor-pointer">
        <Search size={14} />
        <span>Cari transaksi, laporan...</span>
        <span className="ml-auto text-xs bg-white/[0.06] px-1.5 py-0.5 rounded">⌘K</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button className="relative btn-ghost p-2">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary-500" />
        </button>

        <div className="relative">
          <button onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/[0.05] transition-colors">
            <div className="w-7 h-7 rounded-full bg-accent-gradient flex items-center justify-center text-xs font-semibold text-white">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          </button>

          <AnimatePresence>
            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <motion.div
                  initial={{ opacity:0, scale:0.95, y:-4 }}
                  animate={{ opacity:1, scale:1, y:0 }}
                  exit={{ opacity:0, scale:0.95, y:-4 }}
                  className="absolute right-0 mt-2 w-52 card py-1 z-50">
                  <div className="px-4 py-3 border-b border-white/[0.06]">
                    <p className="text-sm font-medium text-slate-100">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                  <button onClick={() => { navigate('/settings'); setProfileOpen(false) }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition-colors">
                    <User size={14} />Profil
                  </button>
                  <button onClick={() => { handleLogout(); setProfileOpen(false) }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors">
                    <LogOut size={14} />Keluar
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
