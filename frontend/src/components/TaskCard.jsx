export default function TaskCard({ task, innerRef, draggableProps, dragHandleProps, isDragging, onClick, onDelete, members }) {
  const assignee = members?.find((m) => m.user_id === task.assigned_to)

  return (
    <div
      className={`bg-white rounded-xl p-3.5 border border-slate-200/70 shadow-sm hover:shadow-md hover:border-indigo-200 cursor-grab active:cursor-grabbing transition-all group relative ${isDragging ? 'shadow-xl border-indigo-300 rotate-2 opacity-90' : ''}`}
      ref={innerRef}
      {...draggableProps}
      {...dragHandleProps}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-slate-800 leading-snug break-words flex-1">{task.title}</h4>
        <button
          className="shrink-0 w-6 h-6 flex items-center justify-center rounded-md text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
          onClick={(e) => { e.stopPropagation(); onDelete() }}
          title="Delete task"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
      {task.description && (
        <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{task.description}</p>
      )}
      <div className="flex items-center gap-2 mt-2.5 flex-wrap">
        {assignee && (
          <div className="flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-xs font-medium">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {assignee.username}
          </div>
        )}
        {task.due_date && (
          <div className="flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-500 rounded-md text-xs font-medium">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        )}
      </div>
    </div>
  )
}
