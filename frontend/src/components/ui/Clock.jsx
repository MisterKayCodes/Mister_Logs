import { useEffect, useState } from 'react'

function formatWAT(date) {
  const formatted = date.toLocaleTimeString('en-US', {
    timeZone: 'Africa/Lagos',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  return `${formatted}`
}

export default function Clock() {
  const [time, setTime] = useState(() => formatWAT(new Date()))

  useEffect(() => {
    const id = setInterval(() => {
      setTime(formatWAT(new Date()))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return <span className="text-sm font-medium text-zinc-400 tabular-nums shrink-0">{time}</span>
}
