import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

// ── Watermark overlay — shows user identity on every screen ──────────────────
function Watermark({ user }) {
  if (!user) return null
  const id   = user.email || user.teacherId || user.rollNo || user.hodId || ''
  const text = `${user.name} • ${id} • VSIT`
  return (
    <div
      className="fixed inset-0 pointer-events-none select-none z-30"
      style={{ overflow: 'hidden' }}>
      {Array.from({ length: 30 }).map((_, i) => (
        <div key={i} style={{
          position:    'absolute',
          top:         `${(i % 6) * 18 + 2}%`,
          left:        `${Math.floor(i / 6) * 22 - 5}%`,
          transform:   'rotate(-25deg)',
          fontSize:    '11px',
          fontWeight:  '500',
          color:       'rgba(0,0,0,0.055)',
          whiteSpace:  'nowrap',
          fontFamily:  'monospace',
          letterSpacing: '0.03em',
        }}>
          {text}
        </div>
      ))}
    </div>
  )
}

const adminNav = [
  { path: '/dashboard',     label: 'Dashboard',    icon: '🏠' },
  { path: '/students',      label: 'Students',     icon: '👨‍🎓' },
  { path: '/teachers',      label: 'Teachers',     icon: '👨‍🏫' },
  { path: '/hods',          label: 'HODs',         icon: '🎓' },
  { path: '/classes',       label: 'Classes',      icon: '🏫' },
  { path: '/subjects',      label: 'Subjects',     icon: '📚' },
  { path: '/attendance',    label: 'Attendance',   icon: '✅' },
  { path: '/reports',       label: 'Reports',      icon: '📊' },
  { path: '/fees',          label: 'Fees',         icon: '💰' },
  { path: '/notices',       label: 'Notice Board', icon: '📢' },
  { path: '/leaves',        label: 'Leaves',       icon: '📝' },
  { path: '/notifications', label: 'Alerts',       icon: '🔔' },
  { path: '/profile',       label: 'Profile',      icon: '👤' },
]
const teacherNav = [
  { path: '/dashboard',     label: 'Dashboard',   icon: '🏠' },
  { path: '/my-notices',    label: 'Notices',     icon: '📢' },
  { path: '/assignments',   label: 'Assignments', icon: '📋' },
  { path: '/students',      label: 'Students',    icon: '👨‍🎓' },
  { path: '/subjects',      label: 'Subjects',    icon: '📚' },
  { path: '/attendance',    label: 'Attendance',  icon: '✅' },
  { path: '/reports',       label: 'Reports',     icon: '📊' },
  { path: '/leaves',        label: 'Leaves',      icon: '📝' },
  { path: '/notifications', label: 'Alerts',      icon: '🔔' },
  { path: '/profile',       label: 'Profile',     icon: '👤' },
]
const studentNav = [
  { path: '/dashboard',      label: 'Home',        icon: '🏠' },
  { path: '/my-timetable',   label: 'Timetable',   icon: '📅' },
  { path: '/my-assignments', label: 'Assignments', icon: '📋' },
  { path: '/my-notices',     label: 'Notices',     icon: '📢' },
  { path: '/my-fee',         label: 'Fee',         icon: '💰' },
  { path: '/reports',        label: 'Attendance',  icon: '📊' },
  { path: '/leaves',         label: 'Leave',       icon: '📝' },
  { path: '/notifications',  label: 'Alerts',      icon: '🔔' },
  { path: '/profile',        label: 'Profile',     icon: '👤' },
]
const hodNav = [
  { path: '/dashboard',  label: 'Dashboard',   icon: '🏠' },
  { path: '/my-notices', label: 'Notices',     icon: '📢' },
  { path: '/timetable',  label: 'Timetable',   icon: '📅' },
  { path: '/assignments',label: 'Assignments', icon: '📋' },
  { path: '/profile',    label: 'Profile',     icon: '👤' },
]

export default function Layout({ children }) {
  const { currentUser, logout, notifications, notices, noticeReads, markNoticeRead, deleteAdmin } = useApp()
  const location = useLocation()
  const navigate  = useNavigate()
  const [drawerOpen, setDrawerOpen]           = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletePw, setDeletePw]               = useState('')
  const [deleteError, setDeleteError]         = useState('')
  const [isMobile, setIsMobile]               = useState(window.innerWidth < 768)
  const [isHidden, setIsHidden]               = useState(false)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  // Black screen when app goes to background (reduces screenshot via screen recorder)
  useEffect(() => {
    const handleVis = () => setIsHidden(document.hidden)
    document.addEventListener('visibilitychange', handleVis)
    return () => document.removeEventListener('visibilitychange', handleVis)
  }, [])

  const unread = notifications.filter(n => !n.read).length
  const role   = currentUser?.role
  const dept   = currentUser?.department
  const userId = currentUser?.id || currentUser?.rollNo || currentUser?.teacherId || currentUser?.hodId || 'admin'

  // Active notices for this user
  const activeNotices = (notices || []).filter(n => {
    if (n.expiryDate && new Date(n.expiryDate) < new Date()) return false
    if (n.targetRole && n.targetRole !== 'all' && n.targetRole !== role) return false
    if (n.targetDept && n.targetDept !== dept) return false
    return true
  })

  // Unread notices = active notices not yet read by this user
  const readIds       = (noticeReads || {})[userId] || []
  const unreadNotices = activeNotices.filter(n => !readIds.includes(n.id))
  const urgentNotices = unreadNotices.filter(n => n.priority === 'Urgent').length

  const navItems = role === 'admin'   ? adminNav
    : role === 'teacher' ? teacherNav
    : role === 'hod'     ? hodNav
    : studentNav

  const bottomNav = navItems.slice(0, 5)

  const handleLogout = () => { logout(); navigate('/login') }

  const handleDeleteAdmin = async (e) => {
    e.preventDefault(); setDeleteError('')
    const result = await deleteAdmin(deletePw)
    if (!result.success) { setDeleteError(result.msg); return }
    navigate('/login')
  }

  const roleColor = role === 'admin'   ? 'from-violet-600 to-purple-700'
    : role === 'teacher' ? 'from-blue-600 to-cyan-600'
    : role === 'hod'     ? 'from-orange-500 to-amber-600'
    : 'from-emerald-600 to-teal-600'

  const currentLabel = navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'

  // Badge helper for nav items
  const getBadge = (path) => {
    if (path === '/notifications' && unread > 0) return { count: unread, color: 'bg-red-500' }
    if ((path === '/my-notices') && unreadNotices.length > 0) return { count: unreadNotices.length, color: 'bg-red-500' }
    if (path === '/notices' && activeNotices.length > 0) return { count: activeNotices.length, color: 'bg-indigo-500' }
    return null
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">

      {/* ══ DESKTOP SIDEBAR ══ */}
      {!isMobile && (
        <aside className="w-64 bg-gradient-to-b from-indigo-900 to-indigo-800 text-white flex flex-col shadow-xl flex-shrink-0">
          <div className="p-4 border-b border-indigo-700 flex-shrink-0">
            <h1 className="text-sm font-bold leading-tight">🎓 Virendra Swaroop</h1>
            <p className="text-xs text-indigo-300">Institute of Technology</p>
          </div>
          <div className="p-4 border-b border-indigo-700 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleColor} flex items-center justify-center font-bold text-lg text-white shadow`}>
                {currentUser?.name?.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{currentUser?.name}</p>
                <span className="text-xs text-indigo-300 capitalize">{role}</span>
              </div>
            </div>
          </div>
          <nav className="flex-1 py-3 overflow-y-auto">
            {navItems.map(item => {
              const badge = getBadge(item.path)
              return (
                <Link key={item.path} to={item.path}
                  className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-xl mb-0.5 transition-all text-sm ${
                    location.pathname === item.path ? 'bg-white text-indigo-900 font-semibold shadow' : 'text-indigo-200 hover:bg-indigo-700'
                  }`}>
                  <span className="text-base">{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                  {badge && <span className={`${badge.color} text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold`}>{badge.count}</span>}
                </Link>
              )
            })}
          </nav>
          <div className="p-4 border-t border-indigo-700 flex-shrink-0">
            <button onClick={handleLogout} className="flex items-center gap-3 w-full text-indigo-300 hover:text-white hover:bg-indigo-700 px-3 py-2 rounded-xl transition-all text-sm">
              <span>🚪</span><span>Logout</span>
            </button>
            {role === 'admin' && (
              <button onClick={() => { setShowDeleteConfirm(true); setDeletePw(''); setDeleteError('') }}
                className="flex items-center gap-3 w-full text-red-400 hover:text-red-300 hover:bg-red-900 hover:bg-opacity-30 px-3 py-2 rounded-xl transition-all text-sm mt-1">
                <span>🗑️</span><span>Delete Account</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* ══ MAIN AREA ══ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className={`bg-gradient-to-r ${roleColor} text-white px-4 py-3 flex items-center justify-between shadow-md flex-shrink-0`}>
          <div className="flex items-center gap-3">
            {isMobile && (
              <button onClick={() => setDrawerOpen(true)} className="w-8 h-8 flex flex-col justify-center items-center gap-1.5">
                <span className="w-5 h-0.5 bg-white rounded"></span>
                <span className="w-5 h-0.5 bg-white rounded"></span>
                <span className="w-5 h-0.5 bg-white rounded"></span>
              </button>
            )}
            <h2 className="text-base font-bold leading-tight">{currentLabel}</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/notifications" className="relative">
              <span className="text-xl">🔔</span>
              {unread > 0 && <span className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{unread}</span>}
            </Link>
            {role !== 'admin' && (
              <Link to="/my-notices" className="relative" onClick={() => markNoticeRead && markNoticeRead(userId, activeNotices.map(n => n.id))}>
                <span className="text-xl">📢</span>
                {unreadNotices.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{unreadNotices.length}</span>}
              </Link>
            )}
            <Link to="/profile">
              <div className="w-8 h-8 rounded-full bg-white bg-opacity-20 flex items-center justify-center font-bold text-sm border-2 border-white border-opacity-40">
                {currentUser?.name?.charAt(0)}
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-20 md:pb-6">
          <div className="p-4 md:p-6 max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {/* ══ MOBILE BOTTOM NAV ══ */}
      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-40">
          <div className="flex items-center justify-around px-1 py-1">
            {bottomNav.map(item => {
              const badge = getBadge(item.path)
              return (
                <Link key={item.path} to={item.path}
                  className={`relative flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl transition-all ${location.pathname === item.path ? 'text-indigo-700' : 'text-gray-400'}`}>
                  <span className={`text-xl mb-0.5 ${location.pathname === item.path ? 'scale-110' : ''}`}>{item.icon}</span>
                  <span className={`text-xs font-medium leading-none ${location.pathname === item.path ? 'text-indigo-700' : 'text-gray-400'}`}>
                    {item.label.length > 7 ? item.label.slice(0, 7) : item.label}
                  </span>
                  {badge && <span className={`absolute top-0 right-1 ${badge.color} text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold`}>{badge.count > 9 ? '9+' : badge.count}</span>}
                </Link>
              )
            })}
            {navItems.length > 5 && (
              <button onClick={() => setDrawerOpen(true)} className="flex flex-col items-center justify-center flex-1 py-1.5 px-1 text-gray-400">
                <span className="text-xl mb-0.5">⋯</span>
                <span className="text-xs font-medium">More</span>
              </button>
            )}
          </div>
        </nav>
      )}

      {/* ══ MOBILE DRAWER ══ */}
      {drawerOpen && isMobile && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-gradient-to-b from-indigo-900 to-indigo-800 h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-indigo-700 flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-white font-bold text-sm">🎓 Virendra Swaroop</p>
                  <p className="text-indigo-300 text-xs">Institute of Technology</p>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="text-white text-2xl w-8 h-8 flex items-center justify-center">×</button>
              </div>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${roleColor} flex items-center justify-center font-bold text-xl text-white shadow`}>
                  {currentUser?.name?.charAt(0)}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{currentUser?.name}</p>
                  <span className="text-indigo-300 text-xs capitalize">{role}</span>
                </div>
              </div>
            </div>

            {/* Nav — scrollable */}
            <nav className="py-3 overflow-y-auto flex-1" style={{overscrollBehavior:'contain'}}>
              {navItems.map(item => {
                const badge = getBadge(item.path)
                return (
                  <Link key={item.path} to={item.path}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-5 py-3 mx-2 rounded-xl mb-0.5 transition-all ${
                      location.pathname === item.path ? 'bg-white text-indigo-900 font-semibold shadow' : 'text-indigo-200 hover:bg-indigo-700'
                    }`}>
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-sm flex-1">{item.label}</span>
                    {badge && <span className={`${badge.color} text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold`}>{badge.count}</span>}
                  </Link>
                )
              })}
            </nav>

            <div className="p-4 border-t border-indigo-700 space-y-2 flex-shrink-0">
              <button onClick={handleLogout} className="flex items-center gap-3 w-full bg-red-500 bg-opacity-20 hover:bg-opacity-30 text-red-300 px-4 py-3 rounded-xl transition-all">
                <span>🚪</span><span className="text-sm font-medium">Logout</span>
              </button>
              {role === 'admin' && (
                <button onClick={() => { setDrawerOpen(false); setShowDeleteConfirm(true); setDeletePw(''); setDeleteError('') }}
                  className="flex items-center gap-3 w-full bg-red-800 bg-opacity-30 hover:bg-opacity-50 text-red-300 px-4 py-3 rounded-xl transition-all">
                  <span>🗑️</span><span className="text-sm font-medium">Delete Account</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══ DELETE ADMIN MODAL ══ */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <div className="text-center mb-5">
              <div className="text-5xl mb-3">⚠️</div>
              <h3 className="text-xl font-bold text-gray-800">Delete Admin Account?</h3>
              <p className="text-sm text-gray-500 mt-2">Admin account delete hoga. Students, teachers aur sab data safe rahega.</p>
            </div>
            <form onSubmit={handleDeleteAdmin} className="space-y-4">
              <input type="password" value={deletePw} onChange={e => { setDeletePw(e.target.value); setDeleteError('') }}
                autoComplete="off" className="w-full border-2 border-red-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                placeholder="Enter current password to confirm" />
              {deleteError && <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {deleteError}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={() => { setShowDeleteConfirm(false); setDeletePw(''); setDeleteError('') }}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit" className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold text-sm">🗑️ Delete</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
