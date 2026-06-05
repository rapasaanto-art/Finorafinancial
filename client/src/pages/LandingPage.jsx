import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  TrendingUp, Sparkles, MessageCircle, BarChart3, Shield,
  Zap, Target, ArrowRight, ChevronRight, Star, Bot
} from 'lucide-react'

const FEATURES = [
  { icon: MessageCircle, title: 'Chat Natural', desc: 'Ketik seperti chat biasa. "makan 25rb" langsung tercatat otomatis.' },
  { icon: Sparkles, title: 'AI Parser', desc: 'AI memahami singkatan, typo, bahasa campur, dan nominal non-standar.' },
  { icon: BarChart3, title: 'Analytics Realtime', desc: 'Dashboard finansial premium dengan insights AI yang actionable.' },
  { icon: Bot, title: 'Telegram Bot', desc: 'Catat transaksi langsung dari Telegram. Kapanpun, dimanapun.' },
  { icon: Target, title: 'Saving Goals', desc: 'Set target tabungan dan pantau progress dengan proyeksi AI.' },
  { icon: Shield, title: 'Keamanan Data', desc: 'Enkripsi end-to-end. Data finansialmu aman dan private.' },
]

const TESTIMONIALS = [
  { name: 'Rizky A.', role: 'Freelancer', text: 'Akhirnya ada app keuangan yang beneran gampang dipake. Tinggal chat aja!', stars: 5 },
  { name: 'Sari M.', role: 'Mahasiswa', text: 'AI insights-nya keren banget, bisa tau kebiasaan boros gue tiap bulan.', stars: 5 },
  { name: 'Dito K.', role: 'Wirausaha', text: 'Laporan keuangan otomatis tiap minggu via Telegram, game changer.', stars: 5 },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 overflow-x-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-violet-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-500/6 rounded-full blur-3xl" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-accent-gradient flex items-center justify-center">
            <TrendingUp size={18} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight gradient-text">Finora AI</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
          <a href="#features" className="hover:text-slate-200 transition-colors">Fitur</a>
          <a href="#how" className="hover:text-slate-200 transition-colors">Cara Kerja</a>
          <a href="#pricing" className="hover:text-slate-200 transition-colors">Harga</a>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/login" className="btn-ghost text-sm px-3 py-1.5">Masuk</Link>
          <Link to="/register" className="btn-primary text-sm px-4 py-2">Mulai Gratis</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 pt-24 pb-20 px-6 md:px-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 badge bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-6 px-3 py-1.5 text-xs">
            <Sparkles size={12} />
            Powered by Gemini AI + Telegram Bot
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tight mb-6">
            Take Control of Your<br />
            <span className="gradient-text">Money With AI</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Catat, analisa, dan optimalkan keuangan pribadi secara otomatis lewat
            <strong className="text-slate-200"> Telegram</strong>.
            Cukup chat seperti biasa — AI yang mengurus sisanya.
          </p>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link to="/register" className="btn-primary px-6 py-3 text-base gap-2">
              Mulai Gratis <ArrowRight size={16} />
            </Link>
            <a href="#how" className="btn-secondary px-6 py-3 text-base">
              Lihat Cara Kerja
            </a>
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-4 mt-10 text-sm text-slate-500">
            <span>⭐️ 4.9/5 dari 2000+ users</span>
            <span className="hidden md:inline">·</span>
            <span className="hidden md:inline">🔒 Data terenkripsi</span>
            <span className="hidden md:inline">·</span>
            <span className="hidden md:inline">🆓 Gratis 30 hari</span>
          </div>
        </motion.div>

        {/* Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="max-w-5xl mx-auto mt-16 relative"
        >
          <div className="relative rounded-2xl overflow-hidden border border-white/[0.1] shadow-2xl"
            style={{ boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 60px rgba(99,102,241,0.1)' }}>
            <div className="bg-[#111827] p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-rose-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
                <div className="flex-1 mx-4 h-6 bg-white/[0.04] rounded-md" />
              </div>
              {/* Mock Dashboard */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: 'Total Saldo', val: 'Rp24.5jt', color: 'text-emerald-400' },
                  { label: 'Pemasukan', val: 'Rp12jt', color: 'text-primary-400' },
                  { label: 'Pengeluaran', val: 'Rp7.2jt', color: 'text-rose-400' },
                ].map((m) => (
                  <div key={m.label} className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-3">
                    <p className="text-xs text-slate-500">{m.label}</p>
                    <p className={`text-lg font-bold mt-1 ${m.color}`}>{m.val}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-1 h-24 items-end">
                {[40, 65, 35, 80, 55, 90, 45, 70, 30, 85].map((h, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="w-full rounded-t-md bg-primary-500/40" style={{ height: `${h}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Glow */}
          <div className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ boxShadow: '0 0 80px rgba(99,102,241,0.1)' }} />
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-24 px-6 md:px-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Semua yang kamu butuhkan, <span className="gradient-text">dalam satu app</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Finora AI menggabungkan kekuatan AI, Telegram, dan analytics untuk pengalaman finansial yang mulus.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
                className="card p-5 hover:border-white/[0.15] transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-500/15 border border-primary-500/20 flex items-center justify-center mb-4 group-hover:bg-primary-500/20 transition-colors">
                  <f.icon size={18} className="text-primary-400" />
                </div>
                <h3 className="font-semibold text-slate-200 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 py-24 px-6 md:px-12 border-t border-white/[0.05]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Semudah <span className="gradient-text">kirim pesan</span></h2>
          <p className="text-slate-400 mb-14">3 langkah untuk mulai kontrol keuanganmu</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Daftar & Hubungkan', desc: 'Buat akun dan hubungkan dengan Telegram Bot Finora AI dalam 1 menit.' },
              { step: '02', title: 'Chat Transaksi', desc: 'Ketik "makan 25rb" atau "gaji 5jt" — AI langsung mencatat otomatis.' },
              { step: '03', title: 'Lihat Insights', desc: 'Dashboard real-time + laporan AI mingguan langsung di Telegram.' },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="flex flex-col items-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary-500/15 border border-primary-500/20 flex items-center justify-center text-xl font-bold gradient-text mb-4">
                  {s.step}
                </div>
                <h3 className="font-semibold text-slate-200 mb-2">{s.title}</h3>
                <p className="text-sm text-slate-400 text-center leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 py-24 px-6 md:px-12 border-t border-white/[0.05]">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Dipercaya pengguna</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="card p-5"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array(t.stars).fill(0).map((_, j) => <Star key={j} size={13} className="fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-sm text-slate-300 mb-4 leading-relaxed">"{t.text}"</p>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 px-6 text-center border-t border-white/[0.05]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Mulai kontrol keuanganmu <span className="gradient-text">hari ini</span>
          </h2>
          <p className="text-slate-400 mb-8">Gratis 30 hari. Tidak perlu kartu kredit.</p>
          <Link to="/register" className="btn-primary px-8 py-3.5 text-base gap-2">
            Daftar Gratis <ArrowRight size={16} />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] py-8 px-6 text-center text-sm text-slate-500">
        <p>© 2024 Finora AI. Built with ❤️ for Indonesian financial freedom.</p>
      </footer>
    </div>
  )
}
