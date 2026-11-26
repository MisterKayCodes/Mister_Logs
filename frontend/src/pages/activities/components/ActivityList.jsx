import { useState } from 'react'
import { Check, Pencil, Trash2, X } from 'lucide-react'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function formatTime12h(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

function EditRow({ item, onSave, onCancel }) {
  const [title, setTitle] = useState(item.title)
  const [category, setCategory] = useState(item.category)
  const [activityType, setActivityType] = useState(item.activity_type)
  const [scheduleRule, setScheduleRule] = useState(item.schedule_rule || 'daily')
  const [scheduleDay, setScheduleDay] = useState(item.schedule_day ?? 0)
  const [customDays, setCustomDays] = useState(
    item.schedule_days ? item.schedule_days.split(',').map(Number) : [0, 2, 4]
  )
  const [weeklyTarget, setWeeklyTarget] = useState(item.weekly_target ? String(item.weekly_target) : '')
  const [scheduledTime, setScheduledTime] = useState(item.scheduled_time || '')
  const [dueDate, setDueDate] = useState(item.due_date || '')

  const toggleDay = (idx) => {
    setCustomDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort()
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    await onSave(item.id, {
      title: title.trim(),
      category,
      activity_type: activityType,
      schedule_rule: activityType === 'recurring' ? scheduleRule : null,
      schedule_day: activityType === 'recurring' && scheduleRule === 'weekly' ? Number(scheduleDay) : null,
      schedule_days: activityType === 'recurring' && scheduleRule === 'custom_days' ? customDays.join(',') : null,
      weekly_target: activityType === 'flexible' && weeklyTarget ? Number(weeklyTarget) : null,
      scheduled_time: activityType !== 'flexible' && scheduledTime ? scheduledTime : null,
      due_date: activityType === 'one_time' && dueDate ? dueDate : null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="p-3.5 rounded-xl bg-zinc-900 border border-emerald-500/40 space-y-3">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-white focus:outline-none focus:border-zinc-600"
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
            <option value="custom_days">Custom Days</option>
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

        {activityType === 'flexible' && (
          <select
            value={weeklyTarget}
            onChange={(e) => setWeeklyTarget(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
          >
            <option value="">Every day (no limit)</option>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n}x / week</option>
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

        {activityType !== 'flexible' && (
          <div className="flex items-center gap-1.5">
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              title="Optional scheduled time"
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
            />
            {scheduledTime && (
              <button
                type="button"
                onClick={() => setScheduledTime('')}
                title="Clear time"
                className="px-2.5 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition"
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>

      {activityType === 'recurring' && scheduleRule === 'custom_days' && (
        <div className="flex flex-wrap gap-1.5">
          {DAYS.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => toggleDay(i)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                customDays.includes(i)
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white transition"
        >
          <Check className="w-3.5 h-3.5" /> Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 transition"
        >
          <X className="w-3.5 h-3.5" /> Cancel
        </button>
      </div>
    </form>
  )
}

export default function ActivityList({ items, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null)

  const handleSave = async (id, payload) => {
    await onUpdate(id, payload)
    setEditingId(null)
  }

  return (
    <div className="space-y-2">
      {items.map((item) =>
        editingId === item.id ? (
          <EditRow
            key={item.id}
            item={item}
            onSave={handleSave}
            onCancel={() => setEditingId(null)}
          />
        ) : (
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
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setEditingId(item.id)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition"
                title="Edit activity"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(item.id)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition"
                title="Delete activity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )
      )}
    </div>
  )
}
