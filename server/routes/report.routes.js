const express = require('express')
const asyncHandler = require('../utils/asyncHandler')
const authMiddleware = require('../middleware/auth')
const respond = require('../utils/respond')
const transactionService = require('../services/transactionService')

const router = express.Router()
router.use(authMiddleware)

function getPeriodDates(year, month) {
  const y = Number(year)
  const m = Number(month)
  const start = `${y}-${String(m).padStart(2, '0')}-01`
  const end = new Date(y, m, 0).toISOString().split('T')[0]
  return { start, end }
}

router.get('/monthly', asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query
  const { start, end } = getPeriodDates(year, month)
  const summary = await transactionService.getSummary(req.user.id, start, end)
  const { transactions } = await transactionService.getAll(req.user.id, { start_date: start, end_date: end, limit: 200 })
  return respond.ok(res, { period: { year: Number(year), month: Number(month), start, end }, ...summary, transactions })
}))

router.get('/weekly', asyncHandler(async (req, res) => {
  const start = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]
  const end = new Date().toISOString().split('T')[0]
  const summary = await transactionService.getSummary(req.user.id, start, end)
  const { transactions } = await transactionService.getAll(req.user.id, { start_date: start, end_date: end, limit: 100 })
  return respond.ok(res, { period: { start, end }, ...summary, transactions })
}))

router.get('/yearly', asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear() } = req.query
  const summary = await transactionService.getSummary(req.user.id, `${year}-01-01`, `${year}-12-31`)
  const trend = await transactionService.getMonthlyTrend(req.user.id, 12)
  return respond.ok(res, { year: Number(year), ...summary, monthly: trend })
}))

// Export endpoints
router.get('/export/csv', asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query
  const { start, end } = getPeriodDates(year, month)
  const { transactions } = await transactionService.getAll(req.user.id, { start_date: start, end_date: end, limit: 1000 })

  const header = 'Tanggal,Tipe,Kategori,Deskripsi,Merchant,Nominal,Metode\n'
  const rows = transactions.map(t =>
    `${t.transaction_date},${t.type},${t.category},"${t.description}","${t.merchant || ''}",${t.amount},${t.payment_method || ''}`
  ).join('\n')

  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename=finora-${year}-${month}.csv`)
  res.send('\uFEFF' + header + rows)
}))

router.get('/export/excel', asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query
  const { start, end } = getPeriodDates(year, month)
  const { transactions } = await transactionService.getAll(req.user.id, { start_date: start, end_date: end, limit: 1000 })

  const ExcelJS = require('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Transaksi')
  ws.columns = [
    { header: 'Tanggal', key: 'date', width: 14 },
    { header: 'Tipe', key: 'type', width: 10 },
    { header: 'Kategori', key: 'category', width: 16 },
    { header: 'Deskripsi', key: 'description', width: 30 },
    { header: 'Merchant', key: 'merchant', width: 20 },
    { header: 'Nominal', key: 'amount', width: 16 },
    { header: 'Metode', key: 'method', width: 14 },
  ]
  transactions.forEach(t => ws.addRow({ date: t.transaction_date, type: t.type, category: t.category, description: t.description, merchant: t.merchant || '', amount: Number(t.amount), method: t.payment_method || '' }))

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.setHeader('Content-Disposition', `attachment; filename=finora-${year}-${month}.xlsx`)
  await wb.xlsx.write(res)
  res.end()
}))

router.get('/export/pdf', asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query
  const { start, end } = getPeriodDates(year, month)
  const { transactions } = await transactionService.getAll(req.user.id, { start_date: start, end_date: end, limit: 1000 })
  const summary = await transactionService.getSummary(req.user.id, start, end)

  const PDFDocument = require('pdfkit')
  const doc = new PDFDocument({ margin: 50 })
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename=finora-${year}-${month}.pdf`)
  doc.pipe(res)

  doc.fontSize(22).font('Helvetica-Bold').text('FINORA AI', { align: 'center' })
  doc.fontSize(13).font('Helvetica').text(`Laporan Keuangan — ${month}/${year}`, { align: 'center' })
  doc.moveDown()
  doc.fontSize(12).font('Helvetica-Bold').text('Ringkasan')
  doc.font('Helvetica').fontSize(11)
  doc.text(`Pemasukan : Rp${summary.income.toLocaleString('id-ID')}`)
  doc.text(`Pengeluaran: Rp${summary.expense.toLocaleString('id-ID')}`)
  doc.text(`Tabungan  : Rp${summary.balance.toLocaleString('id-ID')} (${summary.saving_rate}%)`)
  doc.moveDown()
  doc.fontSize(12).font('Helvetica-Bold').text('Transaksi')
  doc.font('Helvetica').fontSize(9)
  transactions.forEach(t => {
    const sign = t.type === 'income' ? '+' : '-'
    doc.text(`${t.transaction_date}  ${sign}Rp${Number(t.amount).toLocaleString('id-ID')}  ${t.description}  [${t.category}]`)
  })
  doc.end()
}))

module.exports = router
