import { useEffect, useState } from 'react'
import { Plus, Search, X, Loader } from 'lucide-react'
import { financeApi } from '../../services/api'
import ExportButtons from '../../components/common/ExportButtons'
import BalanceBar from './components/BalanceBar'
import TransactionForm from './components/TransactionForm'
import TransactionTable from './components/TransactionTable'

const PERIODS = [
  { label: 'Today', value: 'today' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'All', value: '' },
]

const CATEGORIES = [
  'Data & Airtime',
  'Betting',
  'Food & Groceries',
  'Transport',
  'Utilities',
  'Transfer',
  'Telegram Stars',
  'Entertainment',
  'Other',
]

export default function FinancePage() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 })
  const [balances, setBalances] = useState(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('today')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [view, setView] = useState('list') // 'list' | 'create' | 'edit'
  const [editTx, setEditTx] = useState(null)

  const load = (p = page, per = period, q = search, cat = category) => {
    setLoading(true)
    Promise.all([
      financeApi.list({ period: per || undefined, search: q || undefined, category: cat || undefined, page: p }).then(setData),
      financeApi.getBalances(per || 'all').then(setBalances).catch(() => {}),
    ]).finally(() => setLoading(false))
  }

  useEffect(() => { load(1, period, search, category) }, [period, category])
  useEffect(() => { load(page, period, search, category) }, [page])

  const handleSearch = (val) => {
    setSearch(val)
    setPage(1)
    load(1, period, val)
  }

  const handleCreate = async (payload) => {
    await financeApi.create(payload)
    setView('list')
    setPage(1)
    load(1, period, search)
  }

  const handleUpdate = async (payload) => {
    await financeApi.update(editTx.id, payload)
    setView('list')
    load(page, period, search)
  }

  const handleDelete = async () => {
    await financeApi.remove(editTx.id)
    setView('list')
    setPage(1)
    load(1, period, search)
  }

  if (view === 'create') {
    return <TransactionForm onSave={handleCreate} onBack={() => setView('list')} />
  }

  if (view === 'edit') {
    return (
      <TransactionForm
        initial={editTx}
        onSave={handleUpdate}
        onDelete={handleDelete}
        onBack={() => setView('list')}
      />
    )
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-7rem)] gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Finance</h1>
          <p className="text-sm text-zinc-400">{data.total} record(s)</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons
            links={[
              { label: 'CSV', href: financeApi.exportUrl('csv') },
              { label: 'JSON', href: financeApi.exportUrl('json') },
            ]}
          />
          <button
            onClick={() => setView('create')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white transition"
          >
            <Plus className="w-3.5 h-3.5" /> Record
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex gap-1 p-1 rounded-lg bg-zinc-900 border border-zinc-800">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => { setPeriod(p.value); setPage(1) }}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                period === p.value ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1) }}
          className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-zinc-600"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <div className="flex items-center gap-1 ml-auto">
          {searchOpen ? (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-700">
              <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="bg-transparent text-base sm:text-sm text-white placeholder-zinc-500 focus:outline-none w-36"
              />
              <button onClick={() => { setSearchOpen(false); handleSearch('') }}>
                <X className="w-3.5 h-3.5 text-zinc-400 hover:text-white" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <BalanceBar balances={balances} onUpdated={() => load(page, period, search)} />

      <div className="flex-1 flex flex-col gap-3">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-zinc-400">
            <Loader className="w-5 h-5 animate-spin" />
          </div>
        ) : (
          <TransactionTable
            items={data.items}
            page={data.page}
            pages={data.pages}
            onPageChange={setPage}
            onSelect={(tx) => { setEditTx(tx); setView('edit') }}
          />
        )}
      </div>
    </div>
  )
}
