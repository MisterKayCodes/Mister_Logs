import { useEffect, useState } from 'react'
import { ArrowLeft, Download, Plus, Save, Trash2 } from 'lucide-react'
import { notesApi } from '../services/api'

export default function NotesPage() {
  const [notes, setNotes] = useState([])
  const [activeNote, setActiveNote] = useState(null) // null = list view, object = editor view
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const load = () => notesApi.list().then(setNotes)

  useEffect(() => {
    load()
  }, [])

  const openNew = () => {
    setActiveNote({ id: null })
    setTitle('')
    setContent('')
  }

  const openNote = (note) => {
    setActiveNote(note)
    setTitle(note.title)
    setContent(note.content || '')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    if (activeNote?.id) {
      await notesApi.update(activeNote.id, { title: title.trim(), content })
    } else {
      await notesApi.create({ title: title.trim(), content })
    }
    setActiveNote(null)
    load()
  }

  const handleDelete = async (id) => {
    await notesApi.remove(id)
    setActiveNote(null)
    load()
  }

  if (activeNote !== null) {
    return (
      <form onSubmit={handleSave} className="flex flex-col min-h-[calc(100vh-8rem)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveNote(null)}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Notes
          </button>

          <div className="flex items-center gap-2">
            {activeNote.id && (
              <button
                type="button"
                onClick={() => handleDelete(activeNote.id)}
                className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800"
                title="Delete note"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition"
            >
              <Save className="w-4 h-4" /> Save
            </button>
          </div>
        </div>

        <input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-base font-semibold text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
        />

        <textarea
          placeholder="Start writing..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 leading-relaxed resize-none"
        />
      </form>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Notes</h1>
          <p className="text-sm text-zinc-400">{notes.length} note(s)</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={notesApi.exportUrl('txt')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" /> TXT
          </a>
          <a
            href={notesApi.exportUrl('json')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" /> JSON
          </a>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white transition"
          >
            <Plus className="w-3.5 h-3.5" /> New Note
          </button>
        </div>
      </div>

      <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
        {notes.map((n) => (
          <button
            key={n.id}
            onClick={() => openNote(n)}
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
          <p className="text-sm text-zinc-500 text-center py-8">No notes yet. Tap New Note to start.</p>
        )}
      </div>
    </div>
  )
}
