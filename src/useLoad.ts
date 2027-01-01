import { useEffect, useState } from 'react'
import { ApiError, errorMessage } from './api'

/** 화면에 들어올 때 한 번 조회한다. 바꾼 뒤에는 reload 로 다시 조회한다. */
export function useLoad<T>(load: () => Promise<T>, onExpired: () => void) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')

  async function reload() {
    try {
      setData(await load())
      setError('')
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onExpired()
      else setError(errorMessage(e))
    }
  }

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void reload()
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { data, error, reload }
}
