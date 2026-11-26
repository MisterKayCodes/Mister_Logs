import { useEffect, useState } from 'react'
import { activitiesApi } from '../../services/api'
import ExportButtons from '../../components/common/ExportButtons'
import ActivityForm from './components/ActivityForm'
import ActivityList from './components/ActivityList'

export default function ActivitiesPage() {
  const [items, setItems] = useState([])

  const load = () => activitiesApi.list().then(setItems)

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async (payload) => {
    await activitiesApi.create(payload)
    load()
  }

  const handleDelete = async (id) => {
    await activitiesApi.remove(id)
    load()
  }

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
      <ActivityList items={items} onDelete={handleDelete} />
    </div>
  )
}
