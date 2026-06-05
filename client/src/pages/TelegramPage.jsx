import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, CheckCircle, Copy, ExternalLink, MessageCircle, Sparkles, Bell, BarChart3, Zap } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import { useAuth } from '../hooks/useAuth.js'
import toast from 'react-hot-toast'

const BOT_USERNAME = 'FinoraAI_Bot'

const COMMANDS = [
  { cmd: '/start', desc: 'Mulai & sambungkan akun' },
  { cmd: '/balance', desc: 'Cek saldo & ringkasan' },
  { cmd: '/report', desc: 'Laporan keuangan' },
  { cmd: '/budget', desc: 'Cek status budget' },
  { cmd: '/goal', desc: 'Lihat target tabungan' },
  { cmd: '/analysis', desc: 'AI financial analysis' },
  { cmd: '/export', desc: 'Export laporan PDF/Excel' },
  { cmd: '/help', desc: 'Bantuan & panduan' },
]

const EXAMPLES = [
  { input: 'makan bakso 25rb', output: '✅ Pengeluaran Rp25.000 dicatat ke Makanan 🍜' },
  { input: 'gaji masuk 5 juta', output: '✅ Pemasukan Rp5.000.000 dicatat ke Gaji 💼' },
  { input: 'bayar wifi 350rb', output: '✅ Pengeluaran Rp350.000 dicatat ke Tagihan 📋' },
  { input: 'berapa pengeluaran bulan ini?', output: '📊 Total pengeluaran Januari: Rp8.300.000\n📈 Naik 5% vs bulan lalu' },
  { input: 'buat target laptop 15jt', output: '🎯 Target "Laptop" Rp15.000.000 berhasil dibuat!' },
]

const FEATURES = [
  { icon: MessageCircle, title: 'Chat Natural', desc: 'Ketik seperti chat biasa, AI yang parse otomatis' },
  { icon: Sparkles, title: 'AI Parser', desc: 'Memahami singkatan, typo, nominal non-standar' },
  { icon: Bell, title: 'Auto Reminder', desc: 'Pengingat tagihan & subscription otomatis' },
  { icon: BarChart3, title: 'Laporan Mingguan', desc: 'Summary otomatis tiap Senin pagi' },
  { icon: Zap, title: 'Respon Instan', desc: 'Konfirmasi langsung setiap transaksi dicatat' },
]

export default function TelegramPage() {
  const { user } = useAuth()
  const [connected, setConnected] = useState(user?.telegram_id ? true : false)
  const [copied, setCopied] = useState(false)
  const deepLink = `https://t.me/${BOT_USERNAME}?start=${user?.id || 'demo'}`

  const copyCode = () => {
    const code = user?.id || 'DEMO123'
    navigator.clipboard.writeText(code)
    setCopied(true)
    toast.success('Kode disalin!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSimulateConnect = () => {
    setConnected(true)
    toast.success('Telegram berhasil terhubung! 🎉')
  }

  return (
    <div>
      <PageHeader
        title="Telegram Bot"
        subtitle="Catat transaksi langsung dari chat Telegram"
      />

      {/* Connection Status */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className={`card p-5 mb-5 border ${connected ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-primary-500/30 bg-primary-500/5'}`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${connected ? 'bg-emerald-500/15' : 'bg-primary-500/15'}`}>
              ✈️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-200">
                  {connected ? 'Telegram Terhubung' : 'Hubungkan Telegram'}
                </h3>
                {connected && <div className="dot-online" />}
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                {connected
                  ? `@${user?.telegram_username || 'user'} · Bot aktif dan siap menerima transaksi`
                  : 'Ikuti langkah di bawah untuk menghubungkan akunmu'}
              </p>
            </div>
          </div>
          {connected ? (
            <span className="badge badge-income gap-1.5"><CheckCircle size={12} /> Terhubung</span>
          ) : (
            <a href={deepLink} target="_blank" rel="noopener noreferrer"
              className="btn-primary gap-2" onClick={handleSimulateConnect}>
              <Send size={15} /> Buka Telegram Bot
            </a>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Setup Steps */}
        {!connected && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">Cara Menghubungkan</h3>
            <ol className="space-y-4">
              {[
                {
                  step: 1, title: 'Buka Telegram Bot',
                  desc: `Klik tombol di atas atau cari @${BOT_USERNAME} di Telegram`,
                  action: (
                    <a href={deepLink} target="_blank" rel="noopener noreferrer"
                      className="btn-secondary text-xs gap-1.5 mt-2 inline-flex">
                      <ExternalLink size={12} /> Buka @{BOT_USERNAME}
                    </a>
                  )
                },
                {
                  step: 2, title: 'Salin Kode Unikmu',
                  desc: 'Gunakan kode ini saat menjalankan /start di Telegram',
                  action: (
                    <button onClick={copyCode}
                      className="btn-secondary text-xs gap-1.5 mt-2 font-mono">
                      {copied ? <CheckCircle size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {user?.id?.slice(0, 8) || 'DEMO1234'}
                    </button>
                  )
                },
                {
                  step: 3, title: 'Kirim /start + kode',
                  desc: 'Di bot Telegram, ketik /start diikuti kode unikmu',
                  action: (
                    <div className="mt-2 bg-[#0F172A] rounded-lg p-2.5 font-mono text-xs text-primary-400">
                      /start {user?.id?.slice(0, 8) || 'DEMO1234'}
                    </div>
                  )
                },
              ].map(s => (
                <li key={s.step} className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-500/20 border border-primary-500/30 flex items-center justify-center text-xs font-bold text-primary-400 shrink-0 mt-0.5">
                    {s.step}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">{s.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{s.desc}</p>
                    {s.action}
                  </div>
                </li>
              ))}
            </ol>
          </motion.div>
        )}

        {/* Bot Commands */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Commands Tersedia</h3>
          <div className="space-y-2">
            {COMMANDS.map((c, i) => (
              <motion.div key={c.cmd} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.03] transition-colors">
                <code className="text-xs font-mono text-primary-400 bg-primary-500/10 px-2.5 py-1 rounded-lg w-28 text-center shrink-0">
                  {c.cmd}
                </code>
                <span className="text-sm text-slate-400">{c.desc}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Chat Examples */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Contoh Percakapan</h3>
          <div className="space-y-3">
            {EXAMPLES.map((ex, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-2 p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center text-sm shrink-0">👤</div>
                  <div className="bg-white/[0.06] rounded-xl rounded-tl-none px-3 py-2 text-sm text-slate-300 min-w-0">
                    {ex.input}
                  </div>
                </div>
                <div className="flex items-start gap-2 md:justify-end">
                  <div className="bg-primary-500/15 border border-primary-500/20 rounded-xl rounded-tr-none px-3 py-2 text-sm text-slate-200 whitespace-pre-line min-w-0">
                    {ex.output}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-primary-500/20 flex items-center justify-center text-sm shrink-0">🤖</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Features */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Fitur Bot</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="text-center p-3 rounded-xl bg-white/[0.02]">
                <div className="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center mx-auto mb-2">
                  <f.icon size={16} className="text-primary-400" />
                </div>
                <p className="text-xs font-semibold text-slate-200 mb-1">{f.title}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
