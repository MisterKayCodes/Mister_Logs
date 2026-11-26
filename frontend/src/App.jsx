import { useState } from 'react'
import { LogOut } from 'lucide-react'
import TodayPage from './pages/TodayPage'
import ActivitiesPage from './pages/activities'
import FinancePage from './pages/finance'
import NotesPage from './pages/notes'
import AuthScreen from './components/ui/AuthScreen'

const TABS = [
  { id: 'today', label: 'TODAY' },
  { id: 'activities', label: 'ACTIVITIES' },
  { id: 'finance', label: 'FINANCE' },
  { id: 'notes', label: 'NOTES' },
]

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('ml_token'))
  const [tab, setTab] = useState('today')

  const handleLogin = (t) => setToken(t)

  const handleLogout = () => {
    localStorage.removeItem('ml_token')
    setToken(null)
  }

  if (!token) {
    return <AuthScreen onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <span className="font-bold tracking-tight text-white">MISTER LOG</span>
          <div className="flex items-center gap-1">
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
            <button
              onClick={handleLogout}
              title="Lock"
              className="ml-2 p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {tab === 'today' && <TodayPage />}
        {tab === 'activities' && <ActivitiesPage />}
        {tab === 'finance' && <FinancePage />}
        {tab === 'notes' && <NotesPage />}
      </main>
    </div>
  )
}
