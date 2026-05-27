import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <Link to="/" className="flex items-center gap-2.5 text-slate-800 hover:text-indigo-600 transition-colors">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-lg flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-bold text-lg">KanbanBoard</span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-full">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 text-white flex items-center justify-center text-xs font-semibold">
                    {user.username[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-indigo-700">{user.username}</span>
                </div>
                <button
                  onClick={logout}
                  className="text-sm text-slate-500 hover:text-red-500 transition-colors font-medium px-3 py-1.5"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">Sign in</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
