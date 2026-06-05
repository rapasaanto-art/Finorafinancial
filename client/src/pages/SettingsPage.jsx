import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Bell, Shield, Download, Loader2, CheckCircle, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { authApi } from '../api/index.js'
import toast from 'react-hot-toast'

const TABS = [
  { id:'profile',       label:'Profil',      icon:User },
  { id:'notifications', label:'Notifikasi',   icon:Bell },
  { id:'security',      label:'Keamanan',     icon:Shield },
]

function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative w-10 rounded-full transition-colors duration-200 ${checked ? 'bg-primary-500':'bg-white/[0.1]'}`}
      style={{ height:22 }}>
      <span className={`absolute top-0.5 w-[18px] h-[18px] rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-[22px]':'translate-x-0.5'}`}/>
    </button>
  )
}

export default function SettingsPage() {
  const { user, logout, setUser } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab]     = useState('profile')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)

  const [profile, setProfile] = useState({
    name:     user?.name     || '',
    email:    user?.email    || '',
    currency: user?.currency || 'IDR',
  })
  const [notifs, setNotifs] = useState({ weekly_report:true, budget_alert:true, reminder:true, telegram:true })
  const [passwords, setPasswords] = useState({ current:'', new_pass:'', confirm:'' })

  const setP = (k) => (e) => setProfile(p => ({ ...p, [k]:e.target.value }))
  const setPw = (k) => (e) => setPasswords(p => ({ ...p, [k]:e.target.value }))

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = await authApi.updateProfile({ name: profile.name, currency: profile.currency })
      setUser?.(data.user)
      setSaved(true)
      toast.success('Profil disimpan ✅')
      setTimeout(() => setSaved(false), 2500)
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwords.new_pass !== passwords.confirm) return toast.error('Konfirmasi password tidak cocok')
    if (passwords.new_pass.length < 6) return toast.error('Password minimal 6 karakter')
    setSaving(true)
    try {
      await authApi.changePassword({ current_password: passwords.current, new_password: passwords.new_pass })
      toast.success('Password berhasil diubah')
      setPasswords({ current:'', new_pass:'', confirm:'' })
    } catch (err) { toast.error(err.message) }
    finally { setSaving(false) }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    toast.success('Berhasil keluar')
  }

  return (
    <div>
      <PageHeader title="Pengaturan" subtitle="Kelola akun dan preferensimu"/>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar */}
        <div className="lg:w-52 shrink-0">
          <div className="card p-2 space-y-0.5">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left
                  ${tab===t.id ? 'bg-primary-500/15 text-primary-400':'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'}`}>
                <t.icon size={16}/>{t.label}
              </button>
            ))}
            <div className="pt-1 mt-1 border-t border-white/[0.06]">
              <button onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-all">
                <LogOut size={16}/>Keluar
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <motion.div key={tab} initial={{ opacity:0, x:8 }} animate={{ opacity:1, x:0 }} className="flex-1 card p-6">

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <h3 className="text-base font-semibold text-slate-200 mb-4">Informasi Profil</h3>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-accent-gradient flex items-center justify-center text-2xl font-bold text-white">
                  {profile.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">{profile.name}</p>
                  <p className="text-xs text-slate-500">{profile.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Nama Lengkap</label>
                  <input value={profile.name} onChange={setP('name')} className="input" required/>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Email</label>
                  <input value={profile.email} className="input opacity-60 cursor-not-allowed" readOnly title="Email tidak bisa diubah"/>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Mata Uang</label>
                  <select value={profile.currency} onChange={setP('currency')} className="input">
                    <option value="IDR">IDR — Rupiah</option>
                    <option value="USD">USD — Dollar</option>
                    <option value="SGD">SGD — Singapore Dollar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Telegram</label>
                  <input value={user?.telegram_id ? `@${user.telegram_username || user.telegram_id}` : 'Belum terhubung'} className="input opacity-60 cursor-not-allowed" readOnly/>
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-primary gap-2">
                {saving ? <Loader2 size={14} className="animate-spin"/> : saved ? <CheckCircle size={14}/> : null}
                {saved ? 'Tersimpan' : 'Simpan Profil'}
              </button>
            </form>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-200 mb-4">Pengaturan Notifikasi</h3>
              {[
                { key:'weekly_report', label:'Laporan Mingguan AI',   desc:'Terima summary keuangan tiap Senin via Telegram' },
                { key:'budget_alert',  label:'Budget Alert',           desc:'Notifikasi saat pengeluaran mendekati limit' },
                { key:'reminder',      label:'Reminder Tagihan',       desc:'Pengingat jatuh tempo tagihan & subscription' },
                { key:'telegram',      label:'Konfirmasi Telegram',    desc:'Notifikasi setiap transaksi berhasil dicatat' },
              ].map(n => (
                <div key={n.key} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{n.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
                  </div>
                  <Toggle checked={notifs[n.key]} onChange={v => setNotifs(p => ({ ...p, [n.key]:v }))}/>
                </div>
              ))}
              <p className="text-xs text-slate-500">* Pengaturan notifikasi tersimpan lokal. Integrasi server coming soon.</p>
            </div>
          )}

          {tab === 'security' && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <h3 className="text-base font-semibold text-slate-200 mb-4">Ganti Password</h3>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Password Saat Ini</label>
                <input type="password" value={passwords.current} onChange={setPw('current')} placeholder="••••••••" className="input" required/>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Password Baru</label>
                <input type="password" value={passwords.new_pass} onChange={setPw('new_pass')} placeholder="Min. 6 karakter" className="input" required/>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Konfirmasi Password Baru</label>
                <input type="password" value={passwords.confirm} onChange={setPw('confirm')} placeholder="Ulangi password baru" className="input" required/>
              </div>
              <button type="submit" disabled={saving} className="btn-primary gap-2">
                {saving ? <Loader2 size={14} className="animate-spin"/> : null} Ganti Password
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  )
}
