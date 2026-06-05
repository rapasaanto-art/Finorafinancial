import { useState, useEffect, useCallback } from 'react'
import { goalsApi, remindersApi, reportsApi } from '../api/index.js'
import toast from 'react-hot-toast'

// ── Goals ─────────────────────────────────────────────────────
export function useGoals() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await goalsApi.getAll()
      setGoals(data.goals || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const create = async (payload) => {
    const data = await goalsApi.create(payload)
    toast.success('Target dibuat 🎯')
    setGoals((prev) => [data.goal, ...prev])
    return data.goal
  }

  const addFunds = async (id, amount) => {
    const data = await goalsApi.addFunds(id, amount)
    toast.success(data.completed ? '🎉 Target tercapai!' : 'Dana ditambahkan!')
    setGoals((prev) => prev.map((g) => (g.id === id ? data.goal : g)))
    return data
  }

  const remove = async (id) => {
    await goalsApi.delete(id)
    toast.success('Target dihapus')
    setGoals((prev) => prev.filter((g) => g.id !== id))
  }

  return { goals, loading, error, refetch: load, create, addFunds, remove }
}

// ── Reminders ─────────────────────────────────────────────────
export function useReminders() {
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await remindersApi.getAll()
      setReminders(data.reminders || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const create = async (payload) => {
    const data = await remindersApi.create(payload)
    toast.success('Pengingat ditambahkan 🔔')
    setReminders((prev) => [...prev, data.reminder])
    return data.reminder
  }

  const markPaid = async (id) => {
    const data = await remindersApi.markPaid(id)
    toast.success('Ditandai sudah dibayar ✅')
    setReminders((prev) => prev.map((r) => (r.id === id ? data.reminder : r)))
  }

  const remove = async (id) => {
    await remindersApi.delete(id)
    toast.success('Pengingat dihapus')
    setReminders((prev) => prev.filter((r) => r.id !== id))
  }

  return { reminders, loading, error, refetch: load, create, markPaid, remove }
}

// ── Reports ───────────────────────────────────────────────────
export function useReport(type = 'monthly', params = {}) {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const fetcher = type === 'weekly'
      ? reportsApi.getWeekly()
      : type === 'yearly'
      ? reportsApi.getYearly(params.year)
      : reportsApi.getMonthly(params.year, params.month)

    fetcher
      .then((data) => { if (!cancelled) setReport(data) })
      .catch((err) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [type, params.year, params.month])

  const downloadFile = async (format) => {
    const toastId = toast.loading(`Menyiapkan ${format.toUpperCase()}...`)
    try {
      const exportFn = format === 'csv' ? reportsApi.exportCSV
        : format === 'excel' ? reportsApi.exportXLSX
        : reportsApi.exportPDF
      const blob = await exportFn(params)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `finora-report-${params.year || 'all'}.${format === 'excel' ? 'xlsx' : format}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('File berhasil diunduh', { id: toastId })
    } catch (err) {
      toast.error(err.message, { id: toastId })
    }
  }

  return { report, loading, error, downloadFile }
}
