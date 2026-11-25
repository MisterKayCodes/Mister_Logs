import { useState } from 'react'
import TodayPage from './pages/TodayPage'
import ActivitiesPage from './pages/ActivitiesPage'

const TABS = [
  { id: 'today', label: 'TODAY' },
  { id: 'activities', label: 'ACTIVITIES' },
  { id: 'finance', label: 'FINANCE' },
  { id: 'notes', label: 'NOTES' },
]

export default function App() {
  const [tab, setTab] = useState('today')

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-bold tracking-tight text-white">MISTER LOG</span>
          <nav className="flex items-center gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {tab === 'today' && <TodayPage />}
        {tab === 'activities' && <ActivitiesPage />}
        {tab === 'finance' && (
          <div className="p-8 rounded-xl bg-zinc-900 border border-zinc-800 text-center text-zinc-400 text-sm">
            Finance module — coming in Milestone 2.
          </div>
        )}
        {tab === 'notes' && (
          <div className="p-8 rounded-xl bg-zinc-900 border border-zinc-800 text-center text-zinc-400 text-sm">
            Notes module — coming in Milestone 3.
          </div>
        )}
      </main>
    </div>
  )
}
