import { useEffect, useState } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { financeApi } from '../services/api'

const todayStr = () => new Date().toISOString().slice(0, 10)

export default function FinancePage() {
  const [rows, setRows] = useState([])
  const [filterType, setFilterType] = useState('')
  const [txDate, setTxDate] = useState(todayStr())
  const [account, setAccount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [txType, setTxType] = useState('expense')
  const [amount, setAmount] = useState('')

  const load = (type = filterType) => financeApi.list(type).then(setRows)

  useEffect(() => {
    load(filterType)
  }, [filterType])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!account.trim() || !description.trim() || !category.trim() || !amount) return

    await financeApi.create({
      tx_date: txDate || todayStr(),
      account: account.trim(),
      description: description.trim(),
      category: category.trim(),
      tx_type: txType,
      amount: Number(amount),
    })

    setDescription('')
    setAmount('')
    load(filterType)
  }

  const handleDelete = async (id) => {
    await financeApi.remove(id)
    load(filterType)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Finance</h1>
          <p className="text-sm text-zinc-400">Record transactions accurately and export anytime.</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={financeApi.exportUrl('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </a>
          <a
            href={financeApi.exportUrl('json')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" /> JSON
          </a>
        </div>
      </div>

      <form onSubmit={handleCreate} className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <input
            type="date"
            value={txDate}
            onChange={(e) => setTxDate(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
          />
          <input
            type="text"
            placeholder="Account (e.g. UBA)"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500"
          />
          <input
            type="text"
            placeholder="Category (e.g. Feeding)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input
            type="text"
            placeholder="Description (e.g. Bought food)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500"
          />
          <select
            value={txType}
            onChange={(e) => setTxType(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-zinc-200"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="transfer">Transfer</option>
            <option value="bank_charge">Bank Charge</option>
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Amount (₦)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
        >
          <Plus className="w-4 h-4" /> Record Transaction
        </button>
      </form>

      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-400">{rows.length} record(s)</span>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200"
        >
          <option value="">All types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
          <option value="transfer">Transfer</option>
          <option value="bank_charge">Bank Charge</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 text-xs text-zinc-400 uppercase">
            <tr>
              <th className="px-3 py-2.5">Date</th>
              <th className="px-3 py-2.5">Account</th>
              <th className="px-3 py-2.5">Description</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Type</th>
              <th className="px-3 py-2.5 text-right">Amount</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-zinc-800/30">
                <td className="px-3 py-2.5 text-zinc-400 whitespace-nowrap">{r.tx_date}</td>
                <td className="px-3 py-2.5 text-zinc-200">{r.account}</td>
                <td className="px-3 py-2.5 text-zinc-100">{r.description}</td>
                <td className="px-3 py-2.5 text-zinc-400">{r.category}</td>
                <td className="px-3 py-2.5 text-zinc-400 capitalize">{r.tx_type.replace('_', ' ')}</td>
                <td className={`px-3 py-2.5 text-right font-medium whitespace-nowrap ${
                  r.tx_type === 'income' ? 'text-emerald-400' : 'text-zinc-100'
                }`}>
                  ₦{Number(r.amount).toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1 rounded text-zinc-500 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-zinc-500 text-sm">
                  No transactions recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
