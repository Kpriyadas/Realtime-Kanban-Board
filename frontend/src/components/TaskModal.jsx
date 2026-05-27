import { useState, useEffect } from 'react'
import { tasks as tasksApi } from '../api'

export default function TaskModal({ task, lists, members, onClose, onUpdated, onDeleted }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignedTo, setAssignedTo] = useState(null)
  const [dueDate, setDueDate] = useState('')
  const [listId, setListId] = useState(null)

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setAssignedTo(task.assigned_to)
      setDueDate(task.due_date || '')
      setListId(task.list_id)
    }
  }, [task])

  async function handleSave() {
    try {
      const updated = await tasksApi.update(task.id, { title, description, assigned_to: assignedTo, due_date: dueDate || null, list_id: listId })
      onUpdated(updated)
      onClose()
    } catch (err) { console.error(err) }
  }

  async function handleDelete() {
    try {
      await tasksApi.delete(task.id)
      onDeleted(task.id)
      onClose()
    } catch (err) { console.error(err) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 pt-5 pb-2 flex items-center gap-3 border-b border-slate-100">
          <div className="flex-1">
            <input
              className="w-full text-lg font-semibold text-slate-800 outline-none border-b-2 border-transparent focus:border-indigo-400 pb-1 transition"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors" onClick={onClose}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
            <textarea
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none text-sm text-slate-700 resize-none transition"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">List</label>
              <select className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none text-sm text-slate-700 bg-white transition" value={listId || ''} onChange={(e) => setListId(parseInt(e.target.value))}>
                {lists.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Assigned To</label>
              <select className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none text-sm text-slate-700 bg-white transition" value={assignedTo || ''} onChange={(e) => setAssignedTo(e.target.value ? parseInt(e.target.value) : null)}>
                <option value="">Unassigned</option>
                {members.map((m) => <option key={m.user_id} value={m.user_id}>{m.username}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Due Date</label>
              <input type="date" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none text-sm text-slate-700 transition" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="px-6 pb-5 pt-2 flex items-center justify-between border-t border-slate-100">
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-sm font-medium text-red-500 hover:text-white hover:bg-red-500 rounded-lg transition-all flex items-center gap-1.5 border border-red-200 hover:border-red-500"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
            <button onClick={handleSave} className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white text-sm font-medium rounded-lg shadow-md shadow-indigo-200 hover:shadow-lg transition-all">Save</button>
          </div>
        </div>
      </div>
    </div>
  )
}
