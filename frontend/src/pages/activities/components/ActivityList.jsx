import { Trash2 } from 'lucide-react'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function formatTime12h(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

export default function ActivityList({ items, onDelete }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-900 border border-zinc-800"
        >
          <div className="min-w-0">
            <p className="font-medium text-zinc-100 truncate">{item.title}</p>
            <p className="text-xs text-zinc-400 mt-0.5 capitalize">
              {item.category} · {item.activity_type.replace('_', '-')}
              {item.schedule_rule === 'custom_days' && item.schedule_days
                ? ` (${item.schedule_days.split(',').map((d) => DAYS[Number(d)]).join(', ')})`
                : item.schedule_rule
                ? ` (${item.schedule_rule})`
                : ''}
              {item.weekly_target ? ` (${item.weekly_target}x/wk)` : ''}
              {item.scheduled_time ? ` · ${formatTime12h(item.scheduled_time)}` : ''}
            </p>
          </div>
          <button
            onClick={() => onDelete(item.id)}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition"
            title="Delete activity"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
