import { useState } from 'react'
import { ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react'
import { financeApi } from '../../../services/api'

const ACCOUNTS = ['PalmPay', 'Sterling', 'Kuda', 'FCMB', 'UBA', 'Crypto', 'Cash']
const todayStr = () => new Date().toISOString().slice(0, 10)

export default function BalanceBar({ balances, onUpdated }) {
  const [expanded, setExpanded] = useState(false)
  const [hidden, setHidden] = useState(() => localStorage.getItem('ml_hide_balances') === '1')
  const [mode, setMode] = useState(null) // null | 'opening' | 'reconcile'

  // Set Opening state
  const [opAccount, setOpAccount] = useState('PalmPay')
  const [opDate, setOpDate] = useState(todayStr())
  const [opAmount, setOpAmount] = useState('')

  // Reconcile state
  const [recAccount, setRecAccount] = useState('PalmPay')
  const [recActual, setRecActual] = useState('')
  const [error, setError] = useState('')

  const toggleHidden = () => {
    const next = !hidden
    setHidden(next)
    localStorage.setItem('ml_hide_balances', next ? '1' : '0')
  }

  const fmt = (n) => (hidden ? '₦••••' : `₦${Number(n || 0).toLocaleString()}`)

  const handleSaveOpening = async (e) => {
    e.preventDefault()
    if (opAmount === '') return
    setError('')
    try {
      await financeApi.setOpening({
        account: opAccount,
        opening_date: opDate,
        amount: Number(opAmount),
      })
      setOpAmount('')
      setMode(null)
      onUpdated()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save opening balance')
    }
  }

  const handleReconcile = async (e) => {
    e.preventDefault()
    if (recActual === '') return
    setError('')
    try {
      await financeApi.reconcile({
        account: recAccount,
        actual_balance: Number(recActual),
      })
      setRecActual('')
      setMode(null)
      onUpdated()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to reconcile')
    }
  }

  const selectedAppBal =
    balances?.accounts?.find((a) => a.account === recAccount)?.closing ?? 0
  const diff = recActual !== '' ? Number(recActual) - selectedAppBal : null

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-zinc-400">
            Opening: <span className="text-zinc-200 font-medium">{fmt(balances?.total_opening)}</span>
          </span>
          <span className="text-zinc-600">→</span>
          <span className="text-zinc-400">
            Closing: <span className="text-white font-semibold">{fmt(balances?.total_closing)}</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleHidden}
            title={hidden ? 'Show balances' : 'Hide balances'}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 transition"
          >
            Balances {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="pt-2 border-t border-zinc-800 space-y-3">
          {balances?.accounts?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {balances.accounts.map((a) => (
                <div key={a.account} className="rounded-lg bg-zinc-950 border border-zinc-800/80 px-2.5 py-2">
                  <div className="text-zinc-400">{a.account}</div>
                  <div className="text-white font-semibold mt-0.5">{fmt(a.closing)}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">No opening balances set yet.</p>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode(mode === 'opening' ? null : 'opening')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                mode === 'opening' ? 'bg-zinc-700 text-white' : 'bg-zinc-800 text-zinc-300 hover:text-white'
              }`}
            >
              Set Opening
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === 'reconcile' ? null : 'reconcile')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                mode === 'reconcile' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:text-white'
              }`}
            >
              Reconcile
            </button>
          </div>

          {error && <div className="text-xs text-red-400">{error}</div>}

          {mode === 'opening' && (
            <form onSubmit={handleSaveOpening} className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <select
                value={opAccount}
                onChange={(e) => setOpAccount(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-zinc-200"
              >
                {ACCOUNTS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
              <input
                type="date"
                value={opDate}
                onChange={(e) => setOpDate(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-zinc-200"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Opening ₦"
                value={opAmount}
                onChange={(e) => setOpAmount(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-white"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white"
              >
                Save Opening
              </button>
            </form>
          )}

          {mode === 'reconcile' && (
            <form onSubmit={handleReconcile} className="space-y-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={recAccount}
                  onChange={(e) => setRecAccount(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-zinc-200"
                >
                  {ACCOUNTS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Actual bank balance ₦"
                  value={recActual}
                  onChange={(e) => setRecActual(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white"
                >
                  Save Adjustment
                </button>
              </div>
              {diff !== null && (
                <div className="text-xs text-zinc-400">
                  App says: <span className="text-zinc-200">{fmt(selectedAppBal)}</span> → Difference:{' '}
                  <span className={diff < 0 ? 'text-red-400 font-medium' : 'text-emerald-400 font-medium'}>
                    {diff >= 0 ? '+' : ''}₦{diff.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  )
}
