import { Download } from 'lucide-react'

export default function ExportButtons({ links = [] }) {
  return (
    <div className="flex items-center gap-2">
      {links.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200"
        >
          <Download className="w-3.5 h-3.5" /> {label}
        </a>
      ))}
    </div>
  )
}
