import { useState } from 'react'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import PurchaseItems from './PurchaseItems'

const ACCOUNTS = ['PalmPay', 'Sterling', 'Kuda', 'FCMB', 'UBA', 'Crypto', 'Cash']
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
const AUTO_CATEGORIES = {
  income: 'Income',
  gift_received: 'Gift',
  refund: 'Refund',
  internal_transfer: 'Transfer',
}
const todayStr = () => new Date().toISOString().slice(0, 10)
const nowTimeStr = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function TransactionForm({ initial, onSave, onDelete, onBack }) {
  const isEdit = !!initial?.id
  const [txDate, setTxDate] = useState(initial?.tx_date || todayStr())
  const [txTime, setTxTime] = useState(initial?.tx_time || nowTimeStr())
  const [account, setAccount] = useState(initial?.account || 'PalmPay')
  const [description, setDescription] = useState(initial?.description || '')
  const [notes, setNotes] = useState(initial?.notes || '')
  const [txType, setTxType] = useState(initial?.tx_type || 'expense')
  const [category, setCategory] = useState(
    initial?.category || (AUTO_CATEGORIES[initial?.tx_type] ? '' : 'Data & Airtime')
  )
  const [amount, setAmount] = useState(initial?.amount?.toString() || '')

  const showCategoryDropdown = !AUTO_CATEGORIES[txType]

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!description.trim() || !amount) return
    const resolvedCategory = AUTO_CATEGORIES[txType] || category
    onSave({
      tx_date: txDate || todayStr(),
      tx_time: txTime || null,
      account,
      description: description.trim(),
      notes: notes.trim() || null,
      category: resolvedCategory,
      tx_type: txType,
      amount: Number(amount),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Finance
        </button>
        <div className="flex items-center gap-2">
          {isEdit && (
            <button
              type="button"
              onClick={onDelete}
              className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
          >
            <Save className="w-4 h-4" /> {isEdit ? 'Update' : 'Save'}
          </button>
        </div>
      </div>

      <h2 className="text-xl font-bold text-white">
        {isEdit ? 'Edit Transaction' : 'Record Transaction'}
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <input
          type="date"
          value={txDate}
          onChange={(e) => setTxDate(e.target.value)}
          className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-zinc-200"
        />
        <input
          type="time"
          value={txTime}
          onChange={(e) => setTxTime(e.target.value)}
          className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-zinc-200"
        />
        <select
          value={account}
          onChange={(e) => setAccount(e.target.value)}
          className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-zinc-200"
        >
          {ACCOUNTS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select
          value={txType}
          onChange={(e) => setTxType(e.target.value)}
          className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-zinc-200 col-span-2 sm:col-span-1"
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
          <option value="internal_transfer">Internal Transfer</option>
          <option value="gift_given">Gift Given</option>
          <option value="gift_received">Gift Received</option>
          <option value="refund">Refund</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="sm:col-span-2 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Amount (₦)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
        />
      </div>

      {showCategoryDropdown && (
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-zinc-200"
        >
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      )}

      <textarea
        rows={2}
        placeholder="Why / context (optional, for weekly review)..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600 resize-none"
      />

      {isEdit && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <PurchaseItems txId={initial.id} txAmount={Number(initial.amount)} />
        </div>
      )}
    </form>
  )
}
