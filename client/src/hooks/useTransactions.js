import { useState, useEffect, useCallback } from 'react'
import { transactionsApi } from '../api/index.js'
import toast from 'react-hot-toast'

export function useTransactions(filters = {}) {
  const [transactions, setTransactions] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await transactionsApi.getAll(filters)
      setTransactions(data.transactions || [])
      setTotal(data.total || 0)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => { load() }, [load])

  const create = async (payload) => {
    const data = await transactionsApi.create(payload)
    toast.success('Transaksi disimpan ✅')
    await load()
    return data.transaction
  }

  const update = async (id, payload) => {
    const data = await transactionsApi.update(id, payload)
    toast.success('Transaksi diperbarui')
    await load()
    return data.transaction
  }

  const remove = async (id) => {
    await transactionsApi.delete(id)
    toast.success('Transaksi dihapus')
    setTransactions((prev) => prev.filter((t) => t.id !== id))
    setTotal((prev) => prev - 1)
  }

  return { transactions, total, loading, error, refetch: load, create, update, remove }
}

export function useTransactionSummary(period = 'month') {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    transactionsApi.getSummary(period)
      .then((data) => { if (!cancelled) setSummary(data) })
      .catch((err) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [period])

  return { summary, loading, error }
}

export function useMonthlyTrend(months = 6) {
  const [trend, setTrend] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    transactionsApi.getTrend(months)
      .then((data) => { if (!cancelled) setTrend(data.trend || []) })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [months])

  return { trend, loading }
}
