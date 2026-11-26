import { useEffect, useState } from 'react'
import { CheckCircle2, Circle, Clock } from 'lucide-react'
import { todayApi } from '../services/api'

function formatTime12h(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

function Section({ title, items, onToggle }) {
  return (
    <div className="space-y-2">
      <h2 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-zinc-500 italic">No items due today.</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => onToggle(item.id)}
              className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition ${
                item.completed_today
                  ? 'bg-zinc-900/40 border-zinc-800/60 text-zinc-500'
                  : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-100'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.completed_today ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-zinc-500 shrink-0" />
                )}
                <span className={`font-medium leading-snug ${item.completed_today ? 'line-through' : ''}`}>
                  {item.title}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.scheduled_time && (
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300">
                    <Clock className="w-3 h-3" />
                    {formatTime12h(item.scheduled_time)}
                  </span>
                )}
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-800/80 text-zinc-400 capitalize">
                  {item.activity_type.replace('_', '-')}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function TodayPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    todayApi
      .getToday()
      .then(setData)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const handleToggle = async (id) => {
    await todayApi.toggle(id)
    load()
  }

  if (loading) return <p className="text-sm text-zinc-400">Loading today&apos;s plan...</p>

  const formattedDate = data?.date
    ? new Date(data.date + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })
    : 'Today'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{formattedDate}</h1>
        <p className="text-sm text-zinc-400 mt-0.5">What needs to get done today.</p>
      </div>

      <Section title="Business" items={data?.business || []} onToggle={handleToggle} />
      <Section title="Personal" items={data?.personal || []} onToggle={handleToggle} />
    </div>
  )
}
