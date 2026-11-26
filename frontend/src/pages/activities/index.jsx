import { useEffect, useState } from 'react'
import { activitiesApi } from '../../services/api'
import ExportButtons from '../../components/common/ExportButtons'
import ActivityForm from './components/ActivityForm'
import ActivityList from './components/ActivityList'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'business', label: 'Business' },
  { id: 'personal', label: 'Personal' },
]

export default function ActivitiesPage() {
  const [items, setItems] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('all')

  const load = () => activitiesApi.list().then(setItems)

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async (payload) => {
    await activitiesApi.create(payload)
    load()
  }

  const handleUpdate = async (id, payload) => {
    await activitiesApi.update(id, payload)
    load()
  }

  const handleDelete = async (id) => {
    await activitiesApi.remove(id)
    load()
  }

  const filteredItems =
    categoryFilter === 'all' ? items : items.filter((item) => item.category === categoryFilter)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Activities</h1>
          <p className="text-sm text-zinc-400">Organise recurring routines, flexible tasks, and one-time items.</p>
        </div>
        <ExportButtons
          links={[
            { label: 'CSV', href: activitiesApi.exportUrl('csv', 'activities') },
            { label: 'JSON', href: activitiesApi.exportUrl('json', 'activities') },
            { label: 'Logs CSV', href: activitiesApi.exportUrl('csv', 'logs') },
          ]}
        />
      </div>

      <ActivityForm onCreate={handleCreate} />

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setCategoryFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                categoryFilter === f.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ActivityList items={filteredItems} onUpdate={handleUpdate} onDelete={handleDelete} />
      </div>
    </div>
  )
}
