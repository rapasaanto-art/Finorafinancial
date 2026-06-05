import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, FileSpreadsheet, Table, BarChart3 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
import PageHeader from '../components/ui/PageHeader.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import { useReport } from '../hooks/useData.js'
import { useMonthlyTrend } from '../hooks/useTransactions.js'
import { formatCurrency } from '../utils/index.js'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <p className="text-xs text-slate-400 mb-1">{payload[0]?.payload?.month}</p>
      {payload.map((p,i) => (
        <p key={i} style={{ color: p.color }} className="text-xs font-medium">
          {p.name}: {formatCurrency(p.value, true)}
        </p>
      ))}
    </div>
  )
}

export default function ReportsPage() {
  const [period, setPeriod] = useState('monthly')
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)

  const { report, loading, error, downloadFile } = useReport(period, { year, month })
  const { trend, loading: trendLoading } = useMonthlyTrend(6)

  if (error) return <ErrorState message={error} />

  const EXPORT_BTNS = [
    { type:'pdf',   label:'PDF',   icon: FileText },
    { type:'excel', label:'Excel', icon: FileSpreadsheet },
    { type:'csv',   label:'CSV',   icon: Table },
  ]

  return (
    <div>
      <PageHeader
        title="Laporan Keuangan"
        subtitle="Ringkasan & export data finansial"
        actions={
          <div className="flex items-center gap-2">
            {EXPORT_BTNS.map(({ type, label, icon: Icon }) => (
              <button key={type} onClick={() => downloadFile(type)} className="btn-secondary text-xs gap-1.5 py-2">
                <Icon size={13}/>{label}
              </button>
            ))}
          </div>
        }
      />

      {/* Period Selector */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] rounded-xl p-1">
          {['monthly','yearly'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${period===p ? 'bg-primary-500/20 text-primary-400':'text-slate-500 hover:text-slate-300'}`}>
              {p === 'monthly' ? 'Bulanan' : 'Tahunan'}
            </button>
          ))}
        </div>
        {period === 'monthly' && (
          <>
            <select value={month} onChange={e => setMonth(Number(e.target.value))} className="input text-xs py-2 px-3 w-36">
              {Array.from({length:12},(_,i)=>(
                <option key={i+1} value={i+1}>
                  {new Date(2000,i,1).toLocaleDateString('id-ID',{month:'long'})}
                </option>
              ))}
            </select>
            <select value={year} onChange={e => setYear(Number(e.target.value))} className="input text-xs py-2 px-3 w-28">
              {[now.getFullYear(), now.getFullYear()-1, now.getFullYear()-2].map(y => <option key={y}>{y}</option>)}
            </select>
          </>
        )}
        {period === 'yearly' && (
          <select value={year} onChange={e => setYear(Number(e.target.value))} className="input text-xs py-2 px-3 w-28">
            {[now.getFullYear(), now.getFullYear()-1, now.getFullYear()-2].map(y => <option key={y}>{y}</option>)}
          </select>
        )}
      </div>

      {loading ? <Loader className="py-16" text="Memuat laporan..." /> : !report ? null : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
            {[
              { label:'Pemasukan',    value: formatCurrency(report.income, true),    color:'text-emerald-400' },
              { label:'Pengeluaran',  value: formatCurrency(report.expense, true),   color:'text-rose-400' },
              { label:'Tabungan',     value: formatCurrency(report.balance > 0 ? report.balance : 0, true), color:'text-primary-400' },
              { label:'Saving Rate',  value: `${report.saving_rate}%`,               color:'text-violet-400' },
            ].map((k,i) => (
              <motion.div key={k.label} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }} className="card p-4">
                <p className="text-xs text-slate-500">{k.label}</p>
                <p className={`text-xl font-bold mt-0.5 ${k.color}`}>{k.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} className="card p-5">
              <div className="flex items-center gap-2 mb-4"><BarChart3 size={15} className="text-primary-400"/><h3 className="text-sm font-semibold text-slate-200">Pemasukan vs Pengeluaran</h3></div>
              {trendLoading ? <div className="h-44 skeleton rounded-xl"/> : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={trend} barGap={4}>
                    <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:11 }} axisLine={false} tickLine={false}/>
                    <YAxis hide/>
                    <Tooltip content={<CustomTooltip/>}/>
                    <Bar dataKey="income"  name="Pemasukan"    fill="#10b981" radius={[4,4,0,0]} opacity={0.85}/>
                    <Bar dataKey="expense" name="Pengeluaran"  fill="#f43f5e" radius={[4,4,0,0]} opacity={0.85}/>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </motion.div>

            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }} className="card p-5">
              <div className="flex items-center gap-2 mb-4"><BarChart3 size={15} className="text-primary-400"/><h3 className="text-sm font-semibold text-slate-200">Tren Tabungan</h3></div>
              {trendLoading ? <div className="h-44 skeleton rounded-xl"/> : (
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={trend}>
                    <CartesianGrid stroke="rgba(255,255,255,0.04)"/>
                    <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:11 }} axisLine={false} tickLine={false}/>
                    <YAxis hide/>
                    <Tooltip content={<CustomTooltip/>}/>
                    <Line type="monotone" dataKey="saving" name="Tabungan" stroke="#6366f1" strokeWidth={2.5} dot={{ fill:'#6366f1', r:4 }}/>
                  </LineChart>
                </ResponsiveContainer>
              )}
            </motion.div>
          </div>

          {/* Transactions Table */}
          {report.transactions?.length > 0 && (
            <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }} className="card overflow-hidden">
              <div className="p-5 border-b border-white/[0.06]">
                <h3 className="text-sm font-semibold text-slate-200">Daftar Transaksi ({report.transactions.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      {['Tanggal','Deskripsi','Kategori','Nominal','Metode'].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-medium text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.transactions.slice(0,50).map((t,i) => (
                      <tr key={t.id || i} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3 text-slate-400 text-xs">{t.transaction_date?.split('T')[0]}</td>
                        <td className="px-5 py-3 text-slate-200 text-xs max-w-[160px] truncate">{t.description}</td>
                        <td className="px-5 py-3 text-xs text-slate-400">{t.category}</td>
                        <td className={`px-5 py-3 text-xs font-semibold ${t.type==='income'?'text-emerald-400':'text-rose-400'}`}>
                          {t.type==='income'?'+':'-'}{formatCurrency(Number(t.amount))}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-500">{t.payment_method||'—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  )
}
