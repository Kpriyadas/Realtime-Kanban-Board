import { useState } from 'react'
import { Draggable } from '@hello-pangea/dnd'
import TaskCard from './TaskCard'
import { tasks as tasksApi } from '../api'

export default function ListColumn({
  list, innerRef, droppableProps, isDraggingOver,
  onEditTask, onDeleteTask, onTaskCreated, boardMembers, children,
}) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    try {
      const task = await tasksApi.create({
        list_id: list.id,
        title: title.trim(),
        position: list.tasks.length,
      })
      onTaskCreated(task)
      setTitle(''); setShowForm(false)
    } catch (err) { console.error(err) }
  }

  const colors = ['from-indigo-500 to-indigo-600', 'from-amber-500 to-orange-600', 'from-emerald-500 to-teal-600', 'from-rose-500 to-pink-600', 'from-cyan-500 to-blue-600']
  const badgeColor = colors[list.position % colors.length]

  return (
    <div className="shrink-0 w-[280px] bg-slate-100/70 rounded-xl flex flex-col max-h-[calc(100vh-200px)] border border-slate-200/50" ref={innerRef} {...droppableProps}>
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${badgeColor}`} />
          <h3 className="font-semibold text-sm text-slate-700">{list.title}</h3>
        </div>
        <span className="text-xs font-medium text-slate-400 bg-slate-200/60 px-2 py-0.5 rounded-full">{list.tasks.length}</span>
      </div>
      <div className={`flex-1 overflow-y-auto px-2 pb-2 space-y-2 scrollbar-thin ${isDraggingOver ? 'bg-indigo-50/50 rounded-lg' : ''}`}>
        {list.tasks.map((task, index) => (
          <Draggable key={task.id} draggableId={String(task.id)} index={index}>
            {(provided, snapshot) => (
              <TaskCard
                task={task}
                innerRef={provided.innerRef}
                draggableProps={provided.draggableProps}
                dragHandleProps={provided.dragHandleProps}
                isDragging={snapshot.isDragging}
                onClick={() => onEditTask(task)}
                onDelete={() => onDeleteTask(task.id)}
                members={boardMembers}
              />
            )}
          </Draggable>
        ))}
        {children}
      </div>
      {showForm ? (
        <form onSubmit={handleSubmit} className="px-3 pb-3">
          <input
            autoFocus
            className="w-full px-3 py-2 rounded-lg border-2 border-indigo-400 outline-none text-sm"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setShowForm(false)}
          />
          <div className="flex gap-2 mt-2">
            <button type="submit" className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">Add</button>
            <button type="button" className="px-3 py-1.5 text-slate-500 hover:text-slate-700 text-sm transition-colors" onClick={() => { setShowForm(false); setTitle('') }}>Cancel</button>
          </div>
        </form>
      ) : (
        <button
          className="mx-3 mb-3 py-2 rounded-lg text-sm text-slate-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-1.5"
          onClick={() => setShowForm(true)}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Task
        </button>
      )}
    </div>
  )
}
