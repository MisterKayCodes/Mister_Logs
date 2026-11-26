import { useState } from 'react'
import { ChevronRight, Folder, FolderPlus, Pencil, Plus, Trash2 } from 'lucide-react'
import ExportButtons from '../../../components/common/ExportButtons'
import Button from '../../../components/ui/Button'
import { notesApi } from '../../../services/api'

export default function FolderList({
  notes,
  folders,
  onSelectFolder,
  onNewNote,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}) {
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!newFolderName.trim()) return
    await onCreateFolder(newFolderName.trim())
    setNewFolderName('')
    setShowNewFolder(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Folders</h1>
          <p className="text-sm text-zinc-400">{notes.length} total note(s)</p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons
            links={[
              { label: 'TXT', href: notesApi.exportUrl('txt') },
              { label: 'JSON', href: notesApi.exportUrl('json') },
            ]}
          />
          <Button variant="secondary" onClick={() => setShowNewFolder((v) => !v)}>
            <FolderPlus className="w-3.5 h-3.5" /> Folder
          </Button>
          <Button onClick={onNewNote}>
            <Plus className="w-3.5 h-3.5" /> New Note
          </Button>
        </div>
      </div>

      {showNewFolder && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            autoFocus
            type="text"
            placeholder="New folder name..."
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-base sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
          />
          <Button type="submit">Create</Button>
        </form>
      )}

      <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
        <button
          onClick={() => onSelectFolder('')}
          className="w-full px-4 py-3.5 hover:bg-zinc-800/50 transition flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Folder className="w-4 h-4 text-amber-400" />
            <span className="font-medium text-zinc-100">All Notes</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-400 text-sm">
            <span>{notes.length}</span>
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          </div>
        </button>

        {folders.map((f) => {
          const count = notes.filter((n) => (n.folder || 'General') === f.name).length
          return (
            <div
              key={f.id}
              onClick={() => onSelectFolder(f.name)}
              className="w-full px-4 py-3.5 hover:bg-zinc-800/50 transition flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Folder className="w-4 h-4 text-amber-400" />
                <span className="font-medium text-zinc-100">{f.name}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-400 text-sm">
                {f.name !== 'General' && (
                  <>
                    <button
                      onClick={(e) => onRenameFolder(f, e)}
                      className="p-1 rounded text-zinc-500 hover:text-white"
                      title="Rename folder"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => onDeleteFolder(f, e)}
                      className="p-1 rounded text-zinc-500 hover:text-red-400"
                      title="Delete folder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <span>{count}</span>
                <ChevronRight className="w-4 h-4 text-zinc-500" />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
