import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const adminNav = [
  { path: '/dashboard',     label: 'Dashboard',   icon: '🏠' },
  { path: '/students',      label: 'Students',    icon: '👨‍🎓' },
  { path: '/teachers',      label: 'Teachers',    icon: '👨‍🏫' },
  { path: '/hods',          label: 'HODs',        icon: '🎓' },
  { path: '/classes',       label: 'Classes',     icon: '🏫' },
  { path: '/subjects',      label: 'Subjects',    icon: '📚' },
  { path: '/attendance',    label: 'Attendance',  icon: '✅' },
  { path: '/reports',       label: 'Reports',     icon: '📊' },
  { path: '/fees',          label: 'Fees',        icon: '💰' },
  { path: '/notices',       label: 'Notice Board',icon: '📢' },
  { path: '/leaves',        label: 'Leaves',      icon: '📝' },
  { path: '/notifications', label: 'Alerts',      icon: '🔔' },
  { path: '/profile',       label: 'Profile',     icon: '👤' },
]
const teacherNav = [
  { path: '/dashboard',     label: 'Dashboard',   icon: '🏠' },
  { path: '/my-notices',    label: 'Notices',     icon: '📢' },
  { path: '/students',      label: 'Students',    icon: '👨‍🎓' },
  { path: '/subjects',      label: 'Subjects',    icon: '📚' },
  { path: '/attendance',    label: 'Attendance',  icon: '✅' },
  { path: '/reports',       label: 'Reports',     icon: '📊' },
  { path: '/leaves',        label: 'Leaves',      icon: '📝' },
  { path: '/notifications', label: 'Alerts',      icon: '🔔' },
  { path: '/profile',       label: 'Profile',     icon: '👤' },
]
const studentNav = [
  { path: '/dashboard',     label: 'Home',        icon: '🏠' },
  { path: '/my-notices',    label: 'Notices',     icon: '📢' },
  { path: '/my-fee',        label: 'Fee',         icon: '💰' },
  { path: '/reports',       label: 'Attendance',  icon: '📊' },
  { path: '/leaves',        label: 'Leave',       icon: '📝' },
  { path: '/notifications', label: 'Alerts',      icon: '🔔' },
  { path: '/profile',       label: 'Profile',     icon: '👤' },
]
const hodNav = [
  { path: '/dashboard',  label: 'Dashboard', icon: '🏠' },
  { path: '/my-notices', label: 'Notices',   icon: '📢' },
  { path: '/profile',    label: 'Profile',   icon: '👤' },
]

export default function Layout({ children }) {
  const { currentUser, logout, notifications, notices, noticeReads, isNoticeRead, deleteAdmin } = useApp()
  const location = useLocation()
  const navigate  = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletePw, setDeletePw] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const unread = notifications.filter(n => !n.read).length

  // Active notices for current user
  const role = currentUser?.role
  const dept = currentUser?.department
  const activeNotices = (notices || []).filter(n => {
    if (n.expiryDate && new Date(n.expiryDate) < new Date()) return false
    if (n.targetRole && n.targetRole !== 'all' && n.targetRole !== role) return false
    if (n.targetDept && n.targetDept !== dept) return false
    return true
  })
  const urgentNotices = activeNotices.filter(n => n.priority === 'Urgent').length

  // Unread notices count
  const userId = currentUser?.teacherId || currentUser?.hodId || currentUser?.rollNo || currentUser?.id
  const unreadNotices = activeNotices.filter(n => !(noticeReads||[]).some(r => r.noticeId === n.id && r.userId === userId)).length
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const navItems = currentUser?.role === 'admin'   ? adminNav
    : currentUser?.role === 'teacher' ? teacherNav
    : currentUser?.role === 'hod'     ? hodNav
    : studentNav

  // Bottom nav — first 5 items on mobile
  const bottomNav = navItems.slice(0, 5)

  const handleLogout = () => { logout(); navigate('/login') }

  const handleDeleteAdmin = async (e) => {
    e.preventDefault()
    setDeleteError('')
    const result = await deleteAdmin(deletePw)
    if (!result.success) { setDeleteError(result.msg); return }
    navigate('/login')
  }

  const roleColor = currentUser?.role === 'admin'   ? 'from-violet-600 to-purple-700'
    : currentUser?.role === 'teacher' ? 'from-blue-600 to-cyan-600'
    : currentUser?.role === 'hod'     ? 'from-orange-500 to-amber-600'
    : 'from-emerald-600 to-teal-600'

  const currentLabel = navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">

      {/* ══════════ DESKTOP SIDEBAR (hidden on mobile) ══════════ */}
      {!isMobile && (
      <aside className="w-64 bg-gradient-to-b from-indigo-900 to-indigo-800 text-white flex flex-col shadow-xl flex-shrink-0">
        {/* Logo */}
        <div className="p-4 border-b border-indigo-700">
          <h1 className="text-sm font-bold leading-tight">🎓 Virendra Swaroop</h1>
          <p className="text-xs text-indigo-300">Institute of Technology</p>
        </div>

        {/* User */}
        <div className="p-4 border-b border-indigo-700">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleColor} flex items-center justify-center font-bold text-lg text-white shadow`}>
              {currentUser?.name?.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{currentUser?.name}</p>
              <span className="text-xs text-indigo-300 capitalize">{currentUser?.role}</span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {navItems.map(item => (
            <Link key={item.path} to={item.path}
              className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-xl mb-0.5 transition-all text-sm ${
                location.pathname === item.path
                  ? 'bg-white text-indigo-900 font-semibold shadow'
                  : 'text-indigo-200 hover:bg-indigo-700'
              }`}>
              <span className="text-base">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.path === '/notifications' && unread > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{unread}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-indigo-700">
          <button onClick={handleLogout}
            className="flex items-center gap-3 w-full text-indigo-300 hover:text-white hover:bg-indigo-700 px-3 py-2 rounded-xl transition-all text-sm">
            <span>🚪</span><span>Logout</span>
          </button>
          {currentUser?.role === 'admin' && (
            <button onClick={() => { setShowDeleteConfirm(true); setDeletePw(''); setDeleteError('') }}
              className="flex items-center gap-3 w-full text-red-400 hover:text-red-300 hover:bg-red-900 hover:bg-opacity-30 px-3 py-2 rounded-xl transition-all text-sm mt-1">
              <span>🗑️</span><span>Delete Account</span>
            </button>
          )}
        </div>
      </aside>
      )}

      {/* ══════════ MAIN AREA ══════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* ── Top Header ── */}
        <header className={`bg-gradient-to-r ${roleColor} text-white px-4 py-3 flex items-center justify-between shadow-md flex-shrink-0`}>
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            {isMobile && (
            <button onClick={() => setDrawerOpen(true)}
              className="w-8 h-8 flex flex-col justify-center items-center gap-1.5">
              <span className="w-5 h-0.5 bg-white rounded"></span>
              <span className="w-5 h-0.5 bg-white rounded"></span>
              <span className="w-5 h-0.5 bg-white rounded"></span>
            </button>
            )}
            <div>
              <p className="text-xs text-white text-opacity-75 leading-none hidden sm:block">VSIT</p>
              <h2 className="text-base font-bold leading-tight">{currentLabel}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/notifications" className="relative">
              <span className="text-xl">🔔</span>
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{unread}</span>
              )}
            </Link>
            {/* Notice bell for non-admin roles */}
            {currentUser?.role !== 'admin' && (
              <Link to="/my-notices" className="relative">
                <span className="text-xl">📢</span>
                {unreadNotices > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {unreadNotices > 9 ? '9+' : unreadNotices}
                  </span>
                )}
              </Link>
            )}
            <Link to="/profile">
              <div className="w-8 h-8 rounded-full bg-white bg-opacity-20 flex items-center justify-center font-bold text-sm border-2 border-white border-opacity-40">
                {currentUser?.name?.charAt(0)}
              </div>
            </Link>
          </div>
        </header>

        {/* ── Page Content ── */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-6">
          <div className="p-4 md:p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* ══════════ MOBILE BOTTOM NAV ══════════ */}
      {isMobile && (
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-40">
        <div className="flex items-center justify-around px-1 py-1">
          {bottomNav.map(item => (
            <Link key={item.path} to={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-xl transition-all ${
                location.pathname === item.path
                  ? 'text-indigo-700'
                  : 'text-gray-400'
              }`}>
              <span className={`text-xl mb-0.5 transition-all ${location.pathname === item.path ? 'scale-110' : ''}`}>
                {item.icon}
              </span>
              <span className={`text-xs font-medium leading-none ${location.pathname === item.path ? 'text-indigo-700' : 'text-gray-400'}`}>
                {item.label.length > 7 ? item.label.slice(0, 7) : item.label}
              </span>
              {item.path === '/my-notices' && unreadNotices > 0 && (
                <span className="absolute top-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{unreadNotices > 9 ? '9+' : unreadNotices}</span>
              )}
            </Link>
          ))}
          {/* More button if nav > 5 */}
          {navItems.length > 5 && (
            <button onClick={() => setDrawerOpen(true)}
              className="flex flex-col items-center justify-center flex-1 py-1.5 px-1 text-gray-400">
              <span className="text-xl mb-0.5">⋯</span>
              <span className="text-xs font-medium">More</span>
            </button>
          )}
        </div>
      </nav>
      )}

      {/* ══════════ MOBILE DRAWER (full nav) ══════════ */}
      {drawerOpen && isMobile && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setDrawerOpen(false)} />

          {/* Drawer */}
          <div className={`relative w-72 max-w-[85vw] bg-gradient-to-b from-indigo-900 to-indigo-800 h-full flex flex-col shadow-2xl overflow-hidden`}>
            {/* Header */}
            <div className="p-5 border-b border-indigo-700">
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
                  <span className="text-indigo-300 text-xs capitalize">{currentUser?.role}</span>
                </div>
              </div>
            </div>

            {/* Nav links */}
            <nav className="flex-1 py-3 overflow-y-auto overscroll-contain" style={{maxHeight: 'calc(100vh - 180px)'}}>
              {navItems.map(item => (
                <Link key={item.path} to={item.path}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-3 px-5 py-3 mx-2 rounded-xl mb-0.5 transition-all ${
                    location.pathname === item.path
                      ? 'bg-white text-indigo-900 font-semibold shadow'
                      : 'text-indigo-200 hover:bg-indigo-700'
                  }`}>
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-sm flex-1">{item.label}</span>
                  {item.path === '/notifications' && unread > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{unread}</span>
                  )}
                  {item.path === '/notices' && activeNotices.length > 0 && (
                    <span className="bg-indigo-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{activeNotices.length}</span>
                  )}
                  {item.path === '/my-notices' && unreadNotices > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{unreadNotices > 9 ? '9+' : unreadNotices}</span>
                  )}
                </Link>
              ))}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-indigo-700 space-y-2">
              <button onClick={handleLogout}
                className="flex items-center gap-3 w-full bg-red-500 bg-opacity-20 hover:bg-opacity-30 text-red-300 px-4 py-3 rounded-xl transition-all">
                <span>🚪</span><span className="text-sm font-medium">Logout</span>
              </button>
              {currentUser?.role === 'admin' && (
                <button onClick={() => { setDrawerOpen(false); setShowDeleteConfirm(true); setDeletePw(''); setDeleteError('') }}
                  className="flex items-center gap-3 w-full bg-red-800 bg-opacity-30 hover:bg-opacity-50 text-red-300 px-4 py-3 rounded-xl transition-all">
                  <span>🗑️</span><span className="text-sm font-medium">Delete Account</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════ DELETE ADMIN CONFIRM MODAL ══════════ */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <div className="text-center mb-5">
              <div className="text-5xl mb-3">⚠️</div>
              <h3 className="text-xl font-bold text-gray-800">Delete Admin Account?</h3>
              <p className="text-sm text-gray-500 mt-2">
                Yeh action admin account permanently delete kar dega. Baad mein dobara "Create Admin" karna hoga. Students, teachers aur sab data safe rahega.
              </p>
            </div>

            <form onSubmit={handleDeleteAdmin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Confirm karne ke liye current password daalo *</label>
                <input
                  type="password"
                  value={deletePw}
                  onChange={e => { setDeletePw(e.target.value); setDeleteError('') }}
                  autoComplete="off"
                  className="w-full border-2 border-red-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                  placeholder="Enter your current password"
                />
              </div>
              {deleteError && <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {deleteError}</p>}
              <div className="flex gap-3 pt-1">
                <button type="button"
                  onClick={() => { setShowDeleteConfirm(false); setDeletePw(''); setDeleteError('') }}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold text-sm transition-colors">
                  🗑️ Delete Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
