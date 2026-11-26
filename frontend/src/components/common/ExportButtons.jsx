import { Download } from 'lucide-react'

export default function ExportButtons({ links = [] }) {
  const handleDownload = async (href, label) => {
    const token = localStorage.getItem('ml_token')
    const res = await fetch(href, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) return

    const blob = await res.blob()
    const disp = res.headers.get('Content-Disposition') || ''
    const match = disp.match(/filename="?([^";]+)"?/i)
    const ext = label.toLowerCase().includes('json') ? 'json' : label.toLowerCase().includes('txt') ? 'txt' : 'csv'
    const filename = match ? match[1] : `mister_log_export.${ext}`

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex items-center gap-2">
      {links.map(({ label, href }) => (
        <button
          key={label}
          type="button"
          onClick={() => handleDownload(href, label)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> {label}
        </button>
      ))}
    </div>
  )
}
