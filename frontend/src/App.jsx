import { useRef, useState } from 'react'
import { LogOut, RefreshCw } from 'lucide-react'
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
  const [tab, setTab] = useState(() => localStorage.getItem('ml_active_tab') || 'today')

  const handleSetTab = (nextTab) => {
    localStorage.setItem('ml_active_tab', nextTab)
    setTab(nextTab)
  }
  // Incrementing refreshKey remounts the active tab so it re-fetches fresh data
  const [refreshKey, setRefreshKey] = useState(0)
  const [pullDist, setPullDist] = useState(0)
  const [disablePullRefresh, setDisablePullRefresh] = useState(false)
  const startY = useRef(null)

  const handleLogin = (t) => setToken(t)

  const handleLogout = () => {
    localStorage.removeItem('ml_token')
    setToken(null)
  }

  const onTouchStart = (e) => {
    if (disablePullRefresh) return
    // Only arm pull-to-refresh when scrolled to the very top of the page
    if (window.scrollY <= 0) {
      startY.current = e.touches[0].clientY
    }
  }

  const onTouchMove = (e) => {
    if (startY.current === null) return
    const diff = e.touches[0].clientY - startY.current
    if (diff > 0 && window.scrollY <= 0) {
      setPullDist(Math.min(diff * 0.5, 80))
    }
  }

  const onTouchEnd = () => {
    if (pullDist >= 55) {
      setRefreshKey((k) => k + 1)
    }
    startY.current = null
    setPullDist(0)
  }

  if (!token) {
    return <AuthScreen onLogin={handleLogin} />
  }

  return (
    <div
      className="min-h-screen bg-zinc-950 text-zinc-100"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <span className="font-bold tracking-tight text-white">MISTER LOG</span>
          <div className="flex items-center gap-1">
            <nav className="flex items-center gap-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleSetTab(t.id)}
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

      {pullDist > 12 && (
        <div className="flex items-center justify-center py-2 text-xs text-zinc-400 gap-1.5">
          <RefreshCw className={`w-3.5 h-3.5 ${pullDist >= 55 ? 'text-emerald-400 animate-spin' : ''}`} />
          <span>{pullDist >= 55 ? 'Release to refresh' : 'Pull to refresh'}</span>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {tab === 'today' && <TodayPage key={`today-${refreshKey}`} />}
        {tab === 'activities' && <ActivitiesPage key={`activities-${refreshKey}`} />}
        {tab === 'finance' && <FinancePage key={`finance-${refreshKey}`} />}
        {tab === 'notes' && (
          <NotesPage key={`notes-${refreshKey}`} onNoteOpenChange={setDisablePullRefresh} />
        )}
      </main>
    </div>
  )
}
