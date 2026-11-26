import { ArrowLeft, Plus } from 'lucide-react'
import Button from '../../../components/ui/Button'

export default function NoteList({ folderName, notes, onBack, onNewNote, onOpenNote }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Folders
          </button>
          <h1 className="text-xl font-bold text-white">{folderName || 'All Notes'}</h1>
        </div>
        <Button onClick={onNewNote}>
          <Plus className="w-3.5 h-3.5" /> New Note
        </Button>
      </div>

      <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
        {notes.map((n) => (
          <button
            key={n.id}
            onClick={() => onOpenNote(n)}
            className="w-full text-left px-4 py-3 hover:bg-zinc-800/50 transition flex items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <p className="font-semibold text-zinc-100 truncate">{n.title}</p>
              <p className="text-xs text-zinc-400 truncate mt-0.5">
                {n.content ? n.content.split('\n')[0] : 'No additional text'}
              </p>
            </div>
            <span className="text-xs text-zinc-500 shrink-0">
              {new Date(n.updated_at).toLocaleDateString()}
            </span>
          </button>
        ))}
        {notes.length === 0 && (
          <p className="text-sm text-zinc-500 text-center py-8">No notes in this folder yet.</p>
        )}
      </div>
    </div>
  )
}
