import { useState } from 'react'
import { Lock, Loader } from 'lucide-react'

const getDeviceName = () => {
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'Android Device'
  if (/iPhone|iPad|iPod/i.test(ua)) return 'Apple Device'
  if (/Windows/i.test(ua)) return 'Windows PC'
  if (/Mac OS/i.test(ua)) return 'Mac'
  return 'Unknown Device'
}

export default function AuthScreen({ onLogin }) {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const BASE = import.meta.env.VITE_API_BASE_URL || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, device_name: getDeviceName() }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || 'Wrong password')
      }
      const { token } = await res.json()
      localStorage.setItem('ml_token', token)
      onLogin(token)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 mb-4">
            <Lock className="w-6 h-6 text-zinc-400" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Mister Log</h1>
          <p className="text-sm text-zinc-500 mt-1">Your personal command centre</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          {error && (
            <div className="text-xs text-red-400 bg-red-900/20 border border-red-900/40 rounded-lg px-3 py-2 text-center">
              {error}
            </div>
          )}
          <input
            type="password"
            placeholder="Master Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-base text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
          />
          <button
            type="submit"
            disabled={loading || !password}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-sm font-semibold text-white transition flex items-center justify-center gap-2"
          >
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Access'}
          </button>
        </form>
      </div>
    </div>
  )
}
