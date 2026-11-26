import { useState } from 'react'
import { Plus } from 'lucide-react'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function ActivityForm({ onCreate }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('business')
  const [activityType, setActivityType] = useState('recurring')
  const [scheduleRule, setScheduleRule] = useState('daily')
  const [scheduleDay, setScheduleDay] = useState(0)
  const [customDays, setCustomDays] = useState([0, 2, 4])
  const [weeklyTarget, setWeeklyTarget] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [dueDate, setDueDate] = useState('')

  const toggleDay = (idx) => {
    setCustomDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort()
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    await onCreate({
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

    setTitle('')
    setScheduledTime('')
    setDueDate('')
    setWeeklyTarget('')
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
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

      <button
        type="submit"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
      >
        <Plus className="w-4 h-4" /> Add Activity
      </button>
    </form>
  )
}
