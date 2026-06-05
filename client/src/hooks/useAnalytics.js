import { useState, useEffect } from 'react'
import { aiApi } from '../api/index.js'

export function useAnalytics() {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    aiApi.getAnalysis()
      .then((data) => { if (!cancelled) setAnalysis(data) })
      .catch((err) => { if (!cancelled) setError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  return { analysis, loading, error }
}
