import { useEffect, useState } from 'react'
import { notesApi } from '../../services/api'
import FolderList from './components/FolderList'
import NoteList from './components/NoteList'
import NoteEditor from './components/NoteEditor'

export default function NotesPage({ onNoteOpenChange }) {
  const [notes, setNotes] = useState([])
  const [folders, setFolders] = useState([])
  const [selectedFolder, setSelectedFolder] = useState(() => localStorage.getItem('ml_notes_folder') || null)

  const handleSelectFolder = (folderName) => {
    if (folderName === null) {
      localStorage.removeItem('ml_notes_folder')
    } else {
      localStorage.setItem('ml_notes_folder', folderName)
    }
    setSelectedFolder(folderName)
  }
  const [activeNote, setActiveNote] = useState(null)

  useEffect(() => {
    onNoteOpenChange?.(activeNote !== null)
    return () => onNoteOpenChange?.(false)
  }, [activeNote, onNoteOpenChange])

  const load = () => {
    notesApi.list().then(setNotes)
    notesApi.listFolders().then(setFolders)
  }

  useEffect(() => {
    load()
  }, [])

  const handleSave = async (payload) => {
    if (activeNote?.id) {
      await notesApi.update(activeNote.id, payload)
    } else {
      await notesApi.create(payload)
    }
    setActiveNote(null)
    load()
  }

  const handleDelete = async (id) => {
    await notesApi.remove(id)
    setActiveNote(null)
    load()
  }

  const handleCreateFolder = async (name) => {
    await notesApi.createFolder(name)
    load()
  }

  const handleRenameFolder = async (f, e) => {
    e.stopPropagation()
    const next = window.prompt('Rename folder:', f.name)
    if (!next || !next.trim() || next.trim() === f.name) return
    await notesApi.renameFolder(f.id, next.trim())
    load()
  }

  const handleDeleteFolder = async (f, e) => {
    e.stopPropagation()
    await notesApi.deleteFolder(f.id)
    load()
  }

  if (activeNote !== null) {
    return (
      <NoteEditor
        note={activeNote}
        folders={folders}
        backLabel={selectedFolder || 'All Notes'}
        defaultFolder={selectedFolder || 'General'}
        onSave={handleSave}
        onDelete={handleDelete}
        onBack={() => setActiveNote(null)}
      />
    )
  }

  if (selectedFolder === null) {
    return (
      <FolderList
        notes={notes}
        folders={folders}
        onSelectFolder={handleSelectFolder}
        onNewNote={() => setActiveNote({ id: null })}
        onCreateFolder={handleCreateFolder}
        onRenameFolder={handleRenameFolder}
        onDeleteFolder={handleDeleteFolder}
      />
    )
  }

  const visibleNotes = selectedFolder
    ? notes.filter((n) => (n.folder || 'General') === selectedFolder)
    : notes

  return (
    <NoteList
      folderName={selectedFolder}
      notes={visibleNotes}
      onBack={() => handleSelectFolder(null)}
      onNewNote={() => setActiveNote({ id: null })}
      onOpenNote={setActiveNote}
    />
  )
}
