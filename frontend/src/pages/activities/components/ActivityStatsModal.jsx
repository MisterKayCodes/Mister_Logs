import { useEffect, useState } from 'react'
import { X, BarChart3 } from 'lucide-react'
import { activitiesApi } from '../../../services/api'

const PERIODS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'all', label: 'All Time' },
]

export default function ActivityStatsModal({ onClose }) {
  const [period, setPeriod] = useState('all')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    activitiesApi
      .stats(period)
      .then(setData)
      .finally(() => setLoading(false))
  }, [period])

  const zeroItems = data?.items?.filter((i) => i.is_active && i.completions === 0) || []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-semibold text-white">Activity Stats</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="flex flex-wrap gap-1.5">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  period === p.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-zinc-400">Loading stats...</div>
          ) : (
            <>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 text-xs text-zinc-300 space-y-1">
                <div>
                  <span className="font-semibold text-white">{data?.total_completions || 0}</span> total completions
                  {data?.top_activity ? (
                    <>
                      {' • '}Top:{' '}
                      <span className="font-semibold text-emerald-400">
                        {data.top_activity} ({data.top_completions}x)
                      </span>
                    </>
                  ) : null}
                </div>
                {zeroItems.length > 0 && (
                  <div className="text-zinc-400">
                    0 completions: {zeroItems.map((i) => i.title).join(', ')}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {data?.items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2.5"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-white">{item.title}</span>
                        {!item.is_active && (
                          <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                            Paused
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {item.activity_type}
                        {item.schedule_rule ? ` • ${item.schedule_rule}` : ''}
                        {item.weekly_target ? ` • ${item.weekly_target}x/wk` : ''}
                        {item.last_done ? ` • Last: ${item.last_done}` : ' • Never done'}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        item.completions > 0
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {item.completions}x
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
