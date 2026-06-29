import { useState, useEffect, useCallback } from 'react'
import { scanService } from '../services/scanService'

export function useStats() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(null)
  const load = useCallback(() => {
    setLoading(true)
    scanService.stats().then(setData).catch(e => setErr(e.response?.data?.detail||'Failed')).finally(() => setLoading(false))
  }, [])
  useEffect(() => { load() }, [load])
  return { data, loading, err, refresh: load }
}

export function useHistory(page, filter, search) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(null)
  const load = useCallback(() => {
    setLoading(true)
    scanService.history(page, 20, filter, search).then(setData).catch(e => setErr(e.response?.data?.detail||'Failed')).finally(() => setLoading(false))
  }, [page, filter, search])
  useEffect(() => { load() }, [load])
  return { data, loading, err, refresh: load }
}

export function useDebounce(v, ms = 350) {
  const [d, setD] = useState(v)
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t) }, [v, ms])
  return d
}
