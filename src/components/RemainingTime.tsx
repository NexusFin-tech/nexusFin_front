import { useEffect, useState } from 'react'

function format(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${Math.floor(seconds / 3600)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`
}

/** 로그인이 끝날 때까지 남은 시간. 1초마다 이 글자만 다시 그린다. */
export default function RemainingTime({ expiresAt }: { expiresAt: number }) {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  return <span className="tabular-nums">{format(expiresAt - now)}</span>
}
