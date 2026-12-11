import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const adminNav = [
  { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { path: '/students', label: 'Students', icon: '👨‍🎓' },
  { path: '/teachers', label: 'Teachers', icon: '👨‍🏫' },
  { path: '/hods', label: 'HOD Management', icon: '🎓' },
  { path: '/classes', label: 'Classes', icon: '🏫' },
  { path: '/subjects', label: 'Subjects', icon: '📚' },
  { path: '/attendance', label: 'Attendance', icon: '✅' },
  { path: '/reports', label: 'Reports', icon: '📊' },
  { path: '/leaves', label: 'Leaves', icon: '📝' },
  { path: '/notifications', label: 'Notifications', icon: '🔔' },
  { path: '/profile', label: 'Profile', icon: '👤' },
]

const teacherNav = [
  { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { path: '/students', label: 'Students', icon: '👨‍🎓' },
  { path: '/subjects', label: 'Subjects', icon: '📚' },
  { path: '/attendance', label: 'Attendance', icon: '✅' },
  { path: '/reports', label: 'Reports', icon: '📊' },
  { path: '/leaves', label: 'Leaves', icon: '📝' },
  { path: '/notifications', label: 'Notifications', icon: '🔔' },
  { path: '/profile', label: 'Profile', icon: '👤' },
]

const studentNav = [
  { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { path: '/reports', label: 'My Attendance', icon: '📊' },
  { path: '/leaves', label: 'Leave', icon: '📝' },
  { path: '/notifications', label: 'Notifications', icon: '🔔' },
  { path: '/profile', label: 'Profile', icon: '👤' },
]

const hodNav = [
  { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { path: '/profile',   label: 'Profile',   icon: '👤' },
]

export default function Layout({ children }) {
  const { currentUser, logout, notifications } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const unread = notifications.filter(n => !n.read).length

  const navItems = currentUser?.role === 'admin' ? adminNav
    : currentUser?.role === 'teacher' ? teacherNav
    : currentUser?.role === 'hod' ? hodNav
    : studentNav

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const roleBadgeColor = currentUser?.role === 'admin'   ? 'bg-purple-100 text-purple-700'
    : currentUser?.role === 'teacher' ? 'bg-blue-100 text-blue-700'
    : currentUser?.role === 'hod'     ? 'bg-orange-100 text-orange-700'
    : 'bg-green-100 text-green-700'

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-gradient-to-b from-indigo-900 to-indigo-800 text-white transition-all duration-300 flex flex-col shadow-xl`}>
        <div className="flex items-center justify-between p-4 border-b border-indigo-700">
          {sidebarOpen && (
            <div>
              <h1 className="text-sm font-bold leading-tight">🎓 Virendra Swaroop</h1>
              <p className="text-xs text-indigo-300 leading-tight">Institute of Technology</p>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-indigo-300 hover:text-white p-1 rounded">
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        {sidebarOpen && (
          <div className="p-4 border-b border-indigo-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-lg">
                {currentUser?.name?.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold truncate w-36">{currentUser?.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleBadgeColor}`}>
                  {currentUser?.role?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-lg mb-1 transition-all ${
                location.pathname === item.path
                  ? 'bg-white text-indigo-900 font-semibold shadow'
                  : 'text-indigo-200 hover:bg-indigo-700'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {sidebarOpen && (
                <span className="text-sm flex-1">{item.label}</span>
              )}
              {sidebarOpen && item.path === '/notifications' && unread > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unread}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-indigo-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full text-indigo-300 hover:text-white hover:bg-indigo-700 px-3 py-2 rounded-lg transition-all"
          >
            <span>🚪</span>
            {sidebarOpen && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-gray-700">
            {navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
            <Link to="/notifications" className="relative">
              <span className="text-2xl">🔔</span>
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {unread}
                </span>
              )}
            </Link>
            <Link to="/profile" className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600">
              <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                {currentUser?.name?.charAt(0)}
              </div>
              <span className="hidden md:block">{currentUser?.name}</span>
            </Link>
          </div>
        </header>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
