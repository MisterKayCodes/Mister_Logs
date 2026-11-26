import { useEffect, useState } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { activitiesApi } from '../services/api'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function ActivitiesPage() {
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('business')
  const [activityType, setActivityType] = useState('recurring')
  const [scheduleRule, setScheduleRule] = useState('daily')
  const [scheduleDay, setScheduleDay] = useState(0)
  const [scheduledTime, setScheduledTime] = useState('')
  const [dueDate, setDueDate] = useState('')

  const load = () => activitiesApi.list().then(setItems)

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    await activitiesApi.create({
      title: title.trim(),
      category,
      activity_type: activityType,
      schedule_rule: activityType === 'recurring' ? scheduleRule : null,
      schedule_day: activityType === 'recurring' && scheduleRule === 'weekly' ? Number(scheduleDay) : null,
      scheduled_time: scheduledTime || null,
      due_date: activityType === 'one_time' && dueDate ? dueDate : null,
    })

    setTitle('')
    setScheduledTime('')
    setDueDate('')
    load()
  }

  const handleDelete = async (id) => {
    await activitiesApi.remove(id)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Activities</h1>
          <p className="text-sm text-zinc-400">Organise recurring routines, flexible tasks, and one-time items.</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={activitiesApi.exportUrl('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </a>
          <a
            href={activitiesApi.exportUrl('json')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" /> JSON
          </a>
        </div>
      </div>

      <form onSubmit={handleCreate} className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
        <input
          type="text"
          placeholder="Activity title (e.g. Check Telegram channels)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
          >
            <option value="business">Business</option>
            <option value="personal">Personal</option>
          </select>

          <select
            value={activityType}
            onChange={(e) => setActivityType(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
          >
            <option value="recurring">Recurring</option>
            <option value="flexible">Flexible</option>
            <option value="one_time">One-time</option>
          </select>

          {activityType === 'recurring' && (
            <select
              value={scheduleRule}
              onChange={(e) => setScheduleRule(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          )}

          {activityType === 'recurring' && scheduleRule === 'weekly' && (
            <select
              value={scheduleDay}
              onChange={(e) => setScheduleDay(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
            >
              {DAYS.map((d, i) => (
                <option key={d} value={i}>{d}</option>
              ))}
            </select>
          )}

          {activityType === 'one_time' && (
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
            />
          )}

          <input
            type="time"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            title="Optional scheduled time"
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
        >
          <Plus className="w-4 h-4" /> Add Activity
        </button>
      </form>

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
                {item.schedule_rule ? ` (${item.schedule_rule})` : ''}
                {item.scheduled_time ? ` · ${item.scheduled_time}` : ''}
              </p>
            </div>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition"
              title="Delete activity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
