import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { financeApi } from '../../../services/api'

const UNITS = ['', 'Piece', 'Sachet', 'Nylon', 'Loaf', 'Cup', 'Bulb', 'kg', 'g', 'Litre', 'Pack', 'Bunch', 'Carton']

export default function PurchaseItems({ txId, txAmount }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  // new item form state
  const [itemName, setItemName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [unit, setUnit] = useState('')
  const [seller, setSeller] = useState('')
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')

  const load = () =>
    financeApi.listItems(txId).then((data) => {
      setItems(data)
      setLoading(false)
    })

  useEffect(() => {
    load()
  }, [txId])

  // auto-fill seller from last added item
  const lastSeller = items.length > 0 ? items[items.length - 1].seller || '' : ''

  const handleAdd = async () => {
    if (!itemName.trim() || !amount) return
    await financeApi.addItem(txId, {
      item_name: itemName.trim(),
      quantity: parseFloat(quantity) || 1,
      unit: unit || null,
      seller: seller.trim() || null,
      amount: parseFloat(amount),
      notes: notes.trim() || null,
    })
    setItemName('')
    setQuantity('1')
    setUnit('')
    setAmount('')
    setNotes('')
    load()
  }

  const handleRemove = async (itemId) => {
    await financeApi.removeItem(txId, itemId)
    load()
  }

  const itemsTotal = items.reduce((sum, i) => sum + i.amount, 0)
  const unaccounted = txAmount - itemsTotal
  const balanced = Math.abs(unaccounted) < 0.01

  if (loading) return <p className="text-xs text-zinc-500">Loading items...</p>

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          Purchase Breakdown ({items.length} item{items.length !== 1 ? 's' : ''})
        </p>
        {items.length > 0 && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
            balanced
              ? 'bg-emerald-900/40 text-emerald-400'
              : 'bg-yellow-900/40 text-yellow-400'
          }`}>
            {balanced
              ? '✓ Fully accounted'
              : `₦${itemsTotal.toLocaleString()} / ₦${txAmount.toLocaleString()} — ₦${Math.abs(unaccounted).toLocaleString()} ${unaccounted > 0 ? 'unaccounted' : 'over'}`}
          </span>
        )}
      </div>

      {items.length > 0 && (
        <div className="rounded-lg border border-zinc-800 overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-zinc-900/60 text-zinc-500 uppercase">
              <tr>
                <th className="px-2.5 py-2">Item</th>
                <th className="px-2.5 py-2">Qty / Unit</th>
                <th className="px-2.5 py-2">Seller</th>
                <th className="px-2.5 py-2 text-right">₦</th>
                <th className="px-2.5 py-2 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {items.map((item) => (
                <tr key={item.id} className="bg-zinc-900">
                  <td className="px-2.5 py-2 text-zinc-100">
                    {item.item_name}
                    {item.notes && <span className="ml-1 text-zinc-500">({item.notes})</span>}
                  </td>
                  <td className="px-2.5 py-2 text-zinc-400">
                    {item.quantity}{item.unit ? ` ${item.unit}` : ''}
                  </td>
                  <td className="px-2.5 py-2 text-zinc-400">{item.seller || '—'}</td>
                  <td className="px-2.5 py-2 text-right text-zinc-200 font-medium">
                    {item.amount.toLocaleString()}
                  </td>
                  <td className="px-2.5 py-2 text-center">
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="text-zinc-600 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add item form */}
      <div className="space-y-2 p-3 rounded-lg bg-zinc-900/50 border border-zinc-800">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Item name (e.g. Rice)"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="col-span-2 px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
          />
          <div className="flex gap-1.5">
            <input
              type="number"
              placeholder="Qty"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="0"
              step="any"
              className="w-16 px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-white placeholder-zinc-600 focus:outline-none"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="flex-1 px-2 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-zinc-200"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>{u || 'Unit (opt.)'}</option>
              ))}
            </select>
          </div>
          <input
            type="number"
            placeholder="Amount (₦)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0"
            step="any"
            className="px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-white placeholder-zinc-600 focus:outline-none"
          />
          <input
            type="text"
            placeholder={lastSeller ? `Seller (e.g. ${lastSeller})` : 'Seller (opt.)'}
            value={seller}
            onChange={(e) => setSeller(e.target.value)}
            className="px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-white placeholder-zinc-600 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Notes (opt.)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-base sm:text-xs text-white placeholder-zinc-600 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-xs font-medium text-white transition"
        >
          <Plus className="w-3.5 h-3.5" /> Add Item
        </button>
      </div>
    </div>
  )
}
