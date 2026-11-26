const AMOUNT_COLORS = {
  income: 'text-emerald-400',
  gift_received: 'text-emerald-400',
  refund: 'text-emerald-400',
  expense: 'text-red-400',
  gift_given: 'text-red-400',
  internal_transfer: 'text-zinc-100',
}

function formatType(tx_type) {
  return tx_type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function TransactionTable({ items, page, pages, onPageChange, onSelect }) {
  return (
    <div className="flex flex-col flex-1 gap-3">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
        <table className="w-full text-left text-xs sm:text-sm table-fixed">
          <thead className="border-b border-zinc-800 text-[11px] sm:text-xs text-zinc-400 uppercase">
            <tr>
              <th className="px-2.5 py-2.5 sm:px-3 w-[56px] sm:w-auto">Date</th>
              <th className="px-2.5 py-2.5 pr-3 sm:px-3 w-[76px] sm:w-auto">Account</th>
              <th className="px-2.5 py-2.5 sm:px-3">Description</th>
              <th className="px-2.5 py-2.5 sm:px-3 hidden sm:table-cell">Category</th>
              <th className="px-2.5 py-2.5 sm:px-3 hidden sm:table-cell">Type</th>
              <th className="px-2.5 py-2.5 sm:px-3 text-right w-[78px] sm:w-auto">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {items.map((r) => (
              <tr
                key={r.id}
                onClick={() => onSelect(r)}
                className="hover:bg-zinc-800/40 cursor-pointer"
              >
                <td className="px-2.5 py-3.5 sm:px-3 text-zinc-400 whitespace-nowrap">
                  <div>{`${r.tx_date.slice(8, 10)}-${r.tx_date.slice(5, 7)}`}</div>
                  {r.tx_time && (
                    <div className="text-[10px] text-zinc-500">{r.tx_time}</div>
                  )}
                </td>
                <td className="px-2.5 py-2.5 pr-3 sm:px-3 text-zinc-200 truncate">{r.account}</td>
                <td className="px-2.5 py-2.5 sm:px-3 text-zinc-100 truncate">{r.description}</td>
                <td className="px-2.5 py-2.5 sm:px-3 text-zinc-400 hidden sm:table-cell">{r.category}</td>
                <td className="px-2.5 py-2.5 sm:px-3 text-zinc-400 hidden sm:table-cell">{formatType(r.tx_type)}</td>
                <td className={`px-2.5 py-2.5 sm:px-3 text-right font-medium whitespace-nowrap ${
                  AMOUNT_COLORS[r.tx_type] || 'text-zinc-100'
                }`}>
                  ₦{Number(r.amount).toLocaleString()}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-zinc-500 text-sm">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-auto flex items-center justify-center gap-1 py-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                page === p ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
