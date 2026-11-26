import { useState } from 'react'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import Button from '../../../components/ui/Button'

export default function NoteEditor({
  note,
  folders,
  backLabel,
  defaultFolder,
  onSave,
  onDelete,
  onBack,
}) {
  const [title, setTitle] = useState(note?.title || '')
  const [folder, setFolder] = useState(note?.folder || defaultFolder || 'General')
  const [content, setContent] = useState(note?.content || '')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({ title: title.trim(), folder, content })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col min-h-[calc(100vh-8rem)] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> {backLabel}
        </button>

        <div className="flex items-center gap-2">
          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-xs text-zinc-200"
          >
            {folders.map((f) => (
              <option key={f.id} value={f.name}>{f.name}</option>
            ))}
          </select>

          {note?.id && (
            <button
              type="button"
              onClick={() => onDelete(note.id)}
              className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800"
              title="Delete note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <Button type="submit" size="md">
            <Save className="w-4 h-4" /> Save
          </Button>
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
