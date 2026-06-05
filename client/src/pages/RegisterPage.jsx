import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm] = useState({ name:'', email:'', password:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) return toast.error('Lengkapi semua field')
    if (form.password.length < 6) return toast.error('Password minimal 6 karakter')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      navigate('/dashboard')
      toast.success('Akun berhasil dibuat! 🎉')
    } catch (err) {
      toast.error(err.message || 'Registrasi gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-100">Buat akun baru</h2>
        <p className="text-sm text-slate-400 mt-1">Mulai kontrol keuangan dengan AI</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Nama Lengkap</label>
          <input value={form.name} onChange={set('name')} placeholder="Nama kamu" className="input" required autoFocus />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="nama@email.com" className="input" required />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')}
              placeholder="Min. 6 karakter" className="input pr-10" required />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full btn-primary justify-center py-3 text-base">
          {loading ? <Loader2 size={16} className="animate-spin" /> : 'Daftar Gratis'}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500 mt-6">
        Sudah punya akun?{' '}
        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Masuk</Link>
      </p>
    </div>
  )
}
