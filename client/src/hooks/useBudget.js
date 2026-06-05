import { useState, useEffect, useCallback } from 'react'
import { budgetsApi } from '../api/index.js'
import toast from 'react-hot-toast'

export function useBudget() {
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await budgetsApi.getAll()
      setBudgets(data.budgets || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const create = async (payload) => {
    const data = await budgetsApi.create(payload)
    toast.success('Budget dibuat')
    setBudgets((prev) => [data.budget, ...prev])
    return data.budget
  }

  const update = async (id, payload) => {
    const data = await budgetsApi.update(id, payload)
    toast.success('Budget diperbarui')
    setBudgets((prev) => prev.map((b) => (b.id === id ? data.budget : b)))
    return data.budget
  }

  const remove = async (id) => {
    await budgetsApi.delete(id)
    toast.success('Budget dihapus')
    setBudgets((prev) => prev.filter((b) => b.id !== id))
  }

  return { budgets, loading, error, refetch: load, create, update, remove }
}
