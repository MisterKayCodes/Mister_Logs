import { useState } from 'react'
import { ArrowLeft, Check, Copy, Pencil, Save, Trash2 } from 'lucide-react'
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
  // Default existing notes to read-only so tapping a note never triggers accidental edits or mobile keyboard popups
  const [editing, setEditing] = useState(!note?.id)
  const [copied, setCopied] = useState(false)
  const [title, setTitle] = useState(note?.title || '')
  const [folder, setFolder] = useState(note?.folder || defaultFolder || 'General')
  const [content, setContent] = useState(note?.content || '')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({ title: title.trim(), folder, content })
  }

  const handleCopy = async () => {
    // Copy title + body together so the user can paste full context straight into an AI chatbot
    const text = content ? `${title}\n\n${content}` : title
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  if (!editing) {
    return (
      // Full-screen overlay hides the app header/tabs for distraction-free reading
      <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-8 h-14 border-b border-zinc-800/80 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> {backLabel}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs font-medium text-zinc-200 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-5">
          <div className="max-w-3xl mx-auto">
            <div className="pb-4 border-b border-zinc-800/80">
              <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">{title}</h1>
              <span className="inline-block mt-1.5 text-xs text-zinc-500">{folder}</span>
            </div>
            <div className="pt-5 text-base sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap break-words">
              {content || <span className="text-zinc-600 italic">Empty note</span>}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col min-h-[calc(100vh-8rem)] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={note?.id ? () => setEditing(false) : onBack}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> {note?.id ? 'Read' : backLabel}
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
        placeholder="Note title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-base font-semibold text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
      />

      <textarea
        placeholder="Start writing..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="flex-1 w-full min-h-[340px] px-3 py-3 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 resize-none leading-relaxed"
      />
    </form>
  )
}
