import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { DragDropContext, Droppable } from '@hello-pangea/dnd'
import { boards as boardsApi, lists as listsApi, tasks as tasksApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'
import Navbar from '../components/Navbar'
import ListColumn from '../components/ListColumn'
import TaskModal from '../components/TaskModal'
import InviteModal from '../components/InviteModal'

export default function BoardPage() {
  const { id } = useParams()
  const [board, setBoard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedTask, setSelectedTask] = useState(null)
  const [showInvite, setShowInvite] = useState(false)
  const [newListTitle, setNewListTitle] = useState('')
  const [showNewList, setShowNewList] = useState(false)
  const socketRef = useSocket()
  const { user } = useAuth()

  const loadBoard = useCallback(() => {
    boardsApi.get(id).then(setBoard).catch(console.error).finally(() => setLoading(false))
  }, [id])

  useEffect(() => { loadBoard() }, [loadBoard])

  useEffect(() => {
    const socket = socketRef?.current
    if (!socket) return
    socket.emit('join_board', { board_id: parseInt(id) })
    const handlers = {
      'task:created': loadBoard, 'task:updated': loadBoard, 'task:moved': loadBoard, 'task:deleted': loadBoard,
      'list:created': loadBoard, 'list:updated': loadBoard, 'list:deleted': loadBoard,
    }
    Object.entries(handlers).forEach(([e, h]) => socket.on(e, h))
    return () => {
      socket.emit('leave_board', { board_id: parseInt(id) })
      Object.keys(handlers).forEach((e) => socket.off(e))
    }
  }, [id, socketRef, loadBoard])

  async function handleDragEnd(result) {
    if (!result.destination) return
    const { source, destination, draggableId } = result
    if (source.droppableId === destination.droppableId && source.index === destination.index) return
    const taskId = parseInt(draggableId)
    const newListId = parseInt(destination.droppableId)
    const socket = socketRef?.current
    try {
      await tasksApi.update(taskId, { list_id: newListId, position: destination.index })
      const sourceList = board.lists.find((l) => l.id === parseInt(source.droppableId))
      const targetList = board.lists.find((l) => l.id === newListId)
      const movedTask = sourceList?.tasks.find((t) => t.id === taskId)
      if (movedTask && board) {
        const updatedLists = board.lists.map((list) => {
          let tasks = [...list.tasks]
          if (list.id === sourceList.id) tasks = tasks.filter((t) => t.id !== taskId)
          if (list.id === targetList.id && !tasks.find((t) => t.id === taskId)) {
            tasks.splice(destination.index, 0, { ...movedTask, list_id: newListId, position: destination.index })
          }
          return { ...list, tasks: tasks.map((t, i) => ({ ...t, position: i })) }
        })
        setBoard((prev) => ({ ...prev, lists: updatedLists }))
      }
      if (socket) socket.emit('task_moved', { board_id: parseInt(id), task_id: taskId, source, destination })
    } catch (err) { console.error(err); loadBoard() }
  }

  async function handleAddList() {
    if (!newListTitle.trim()) return
    try {
      const lst = await listsApi.create({ board_id: parseInt(id), title: newListTitle, position: board.lists.length })
      setBoard((prev) => ({ ...prev, lists: [...prev.lists, { ...lst, tasks: [] }] }))
      setNewListTitle(''); setShowNewList(false)
      socketRef?.current?.emit('list_created', { board_id: parseInt(id), list: lst })
    } catch (err) { console.error(err) }
  }

  async function handleTaskCreated(task) {
    setBoard((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => l.id === task.list_id ? { ...l, tasks: [...l.tasks, task] } : l)
    }))
    socketRef?.current?.emit('task_created', { board_id: parseInt(id), task })
  }

  async function handleTaskUpdated(task) {
    setBoard((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => {
        if (l.tasks.find((t) => t.id === task.id)) {
          return l.id === task.list_id
            ? { ...l, tasks: l.tasks.map((t) => t.id === task.id ? task : t) }
            : { ...l, tasks: l.tasks.filter((t) => t.id !== task.id) }
        }
        if (l.id === task.list_id) return { ...l, tasks: [...l.tasks, task] }
        return l
      })
    }))
    socketRef?.current?.emit('task_updated', { board_id: parseInt(id), task })
  }

  async function handleTaskDeleted(taskId) {
    setBoard((prev) => ({
      ...prev,
      lists: prev.lists.map((l) => ({ ...l, tasks: l.tasks.filter((t) => t.id !== taskId) }))
    }))
    socketRef?.current?.emit('task_deleted', { board_id: parseInt(id), task_id: taskId })
  }

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/20">
      <Navbar />
      <div className="flex items-center justify-center h-[80vh]">
        <div className="animate-spin w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    </div>
  )
  if (!board) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/20">
      <Navbar />
      <div className="text-center py-20 text-slate-500">Board not found</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/20">
      <Navbar />
      <div className="px-4 sm:px-6 lg:px-8 py-5 overflow-x-auto h-[calc(100vh-56px)]">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800">{board.name}</h1>
          </div>
          <button
            onClick={() => setShowInvite(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-600 font-medium rounded-lg shadow-sm hover:shadow transition-all text-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Invite
          </button>
        </div>
        <div className="flex items-center gap-1.5 mb-5">
          {board.members?.map((m) => (
            <div
              key={m.id}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-white flex items-center justify-center text-xs font-semibold shadow-sm ring-2 ring-white"
              title={m.username}
            >
              {m.username?.[0]?.toUpperCase()}
            </div>
          ))}
        </div>
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 items-start min-h-[300px] pb-4">
            {board.lists.map((list) => (
              <Droppable key={list.id} droppableId={String(list.id)}>
                {(provided, snapshot) => (
                  <ListColumn
                    list={list}
                    innerRef={provided.innerRef}
                    droppableProps={provided.droppableProps}
                    isDraggingOver={snapshot.isDraggingOver}
                    onEditTask={setSelectedTask}
                    onDeleteTask={handleTaskDeleted}
                    onTaskCreated={handleTaskCreated}
                    boardMembers={board.members}
                  >
                    {provided.placeholder}
                  </ListColumn>
                )}
              </Droppable>
            ))}
            <div className="shrink-0 w-[280px]">
              {showNewList ? (
                <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
                  <input
                    autoFocus
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-sm"
                    placeholder="List title"
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddList()}
                  />
                  <div className="flex gap-2 mt-2">
                    <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors" onClick={handleAddList}>Add</button>
                    <button className="px-3 py-1.5 text-slate-500 hover:text-slate-700 text-sm transition-colors" onClick={() => { setShowNewList(false); setNewListTitle('') }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewList(true)}
                  className="w-full py-3 px-4 bg-white/60 hover:bg-white border-2 border-dashed border-slate-300 hover:border-indigo-400 text-slate-500 hover:text-indigo-600 rounded-xl transition-all text-sm font-medium flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Add List
                </button>
              )}
            </div>
          </div>
        </DragDropContext>
      </div>
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          lists={board.lists}
          members={board.members}
          onClose={() => setSelectedTask(null)}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
        />
      )}
      {showInvite && (
        <InviteModal boardId={parseInt(id)} onClose={() => setShowInvite(false)} />
      )}
    </div>
  )
}
