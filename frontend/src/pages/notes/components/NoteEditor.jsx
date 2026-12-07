import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { ArrowLeft, Check, Copy, Moon, Pencil, Save, Sun, Trash2 } from 'lucide-react'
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
  // Persist reader theme separately from the main app so long-form reading can be light during the day
  const [light, setLight] = useState(() => localStorage.getItem('ml_note_light') === '1')
  const [title, setTitle] = useState(note?.title || '')
  const [folder, setFolder] = useState(note?.folder || defaultFolder || 'General')
  const [content, setContent] = useState(note?.content || '')

  const toggleLight = () => {
    const next = !light
    setLight(next)
    localStorage.setItem('ml_note_light', next ? '1' : '0')
  }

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
      <div className={`fixed inset-0 z-50 flex flex-col transition-colors ${light ? 'bg-zinc-50 text-zinc-900' : 'bg-zinc-950 text-zinc-100'}`}>
        <div className={`flex items-center justify-between px-4 sm:px-8 h-14 border-b shrink-0 ${light ? 'border-zinc-200' : 'border-zinc-800/80'}`}>
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex items-center gap-1.5 text-sm ${light ? 'text-zinc-600 hover:text-zinc-900' : 'text-zinc-400 hover:text-white'}`}
          >
            <ArrowLeft className="w-4 h-4" /> {backLabel}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLight}
              title={light ? 'Dark reader' : 'Light reader'}
              className={`p-1.5 rounded-lg border transition ${light ? 'bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100' : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'}`}
            >
              {light ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${light ? 'bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-100' : 'bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800'}`}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${light ? 'bg-zinc-900 text-white hover:bg-zinc-800' : 'bg-zinc-800 text-white hover:bg-zinc-700'}`}
            >
              <Pencil className="w-3.5 h-3.5" /> Edit
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-5">
          <div className="max-w-3xl mx-auto">
            <div className={`pb-4 border-b ${light ? 'border-zinc-200' : 'border-zinc-800/80'}`}>
              <h1 className={`text-xl sm:text-2xl font-bold leading-snug ${light ? 'text-zinc-950' : 'text-white'}`}>{title}</h1>
              <span className={`inline-block mt-1.5 text-xs ${light ? 'text-zinc-500' : 'text-zinc-500'}`}>{folder}</span>
            </div>
            {/* Render Markdown so pasted ChatGPT/Claude notes format cleanly */}
            <div className={`pt-5 text-base sm:text-sm leading-relaxed space-y-3 break-words [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-bold [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_strong]:font-semibold [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:overflow-x-auto [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:italic ${
              light
                ? 'text-zinc-800 [&_h1]:text-zinc-950 [&_h2]:text-zinc-950 [&_strong]:text-zinc-950 [&_code]:bg-zinc-200/80 [&_pre]:bg-zinc-200/80 [&_blockquote]:border-zinc-300 [&_blockquote]:text-zinc-600'
                : 'text-zinc-200 [&_h1]:text-white [&_h2]:text-white [&_strong]:text-white [&_code]:bg-zinc-800 [&_pre]:bg-zinc-900 [&_blockquote]:border-zinc-700 [&_blockquote]:text-zinc-400'
            }`}>
              {content ? (
                <ReactMarkdown>{content}</ReactMarkdown>
              ) : (
                <span className="text-zinc-500 italic">Empty note</span>
              )}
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
