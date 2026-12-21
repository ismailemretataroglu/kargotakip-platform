import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * Bir API çağrısını çalıştırır; yükleniyor/hata/veri durumlarını tutar.
 * refreshMs verilirse veriyi o aralıkla sessizce yeniler (panelde canlı görünüm için).
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[], refreshMs?: number) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const fnRef = useRef(fn)
  useLayoutEffect(() => {
    fnRef.current = fn
  })

  const reload = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      setData(await fnRef.current())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Beklenmeyen bir hata oluştu.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
    if (!refreshMs) return
    const id = setInterval(() => void reload(true), refreshMs)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, refreshMs, ...deps])

  return { data, error, loading, reload, setData }
}
