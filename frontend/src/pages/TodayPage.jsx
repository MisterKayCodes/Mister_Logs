import { useEffect, useState } from 'react'
import { CheckCircle2, ChevronDown, ChevronRight, Circle, Clock as ClockIcon } from 'lucide-react'
import { todayApi } from '../services/api'
import Clock from '../components/ui/Clock'

// Adjust this number (e.g. 2, 3, 4, 5) to control how many pending tasks show per section before "+ Show more"
const TOP_N_VISIBLE = 3

const TYPE_PRIORITY = {
  one_time: 1,
  recurring: 2,
  flexible: 3,
}

function formatTime12h(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

function TaskRow({ item, onToggle }) {
  return (
    <button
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
            <ClockIcon className="w-3 h-3" />
            {formatTime12h(item.scheduled_time)}
          </span>
        )}
        <span className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-800/80 text-zinc-400 capitalize">
          {item.activity_type.replace('_', '-')}
        </span>
      </div>
    </button>
  )
}

function Section({ title, items, onToggle }) {
  const [showAll, setShowAll] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)

  const pending = items
    .filter((i) => !i.completed_today)
    .sort((a, b) => (TYPE_PRIORITY[a.activity_type] ?? 99) - (TYPE_PRIORITY[b.activity_type] ?? 99))
  const completed = items.filter((i) => i.completed_today)

  const visiblePending = showAll ? pending : pending.slice(0, TOP_N_VISIBLE)
  const hiddenCount = pending.length - TOP_N_VISIBLE

  return (
    <div className="space-y-2">
      <h2 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-zinc-500 italic">No items due today.</p>
      ) : (
        <div className="space-y-2">
          {visiblePending.map((item) => (
            <TaskRow key={item.id} item={item} onToggle={onToggle} />
          ))}

          {hiddenCount > 0 && (
            <button
              onClick={() => setShowAll((prev) => !prev)}
              className="w-full py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 rounded-lg border border-dashed border-zinc-800 hover:border-zinc-700 transition"
            >
              {showAll ? 'Show less' : `+ Show ${hiddenCount} more`}
            </button>
          )}

          {completed.length > 0 && (
            <div className="pt-1 space-y-2">
              <button
                onClick={() => setShowCompleted((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400/90 hover:text-emerald-300 transition"
              >
                {showCompleted ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <span>✓ {completed.length} completed</span>
              </button>
              {showCompleted && (
                <div className="space-y-2">
                  {completed.map((item) => (
                    <TaskRow key={item.id} item={item} onToggle={onToggle} />
                  ))}
                </div>
              )}
            </div>
          )}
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
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-2xl font-bold text-white">{formattedDate}</h1>
          <Clock />
        </div>
        <p className="text-sm text-zinc-400 mt-0.5">What needs to get done today.</p>
      </div>

      <Section title="Business" items={data?.business || []} onToggle={handleToggle} />
      <Section title="Personal" items={data?.personal || []} onToggle={handleToggle} />
    </div>
  )
}
