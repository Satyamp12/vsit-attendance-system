import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function StudentDashboard() {
  const { currentUser, attendance, leaves, notifications, marks, notices } = useApp()

  const myAttendance = attendance.filter(a => a.studentId === currentUser?.id)
  const myMarks = marks.filter(m => m.studentId === currentUser?.id)
  const present = myAttendance.filter(a => a.status === 'Present').length
  const absent = myAttendance.filter(a => a.status === 'Absent').length
  const leave = myAttendance.filter(a => a.status === 'Leave').length
  const total = myAttendance.length
  const rate = total > 0 ? Math.round((present / total) * 100) : 0

  const myLeaves = leaves.filter(l => l.studentId === currentUser?.id)
  const unreadNotifs = notifications.filter(n => !n.read).length

  const today = new Date().toISOString().split('T')[0]
  const todayRecord = myAttendance.filter(a => a.date === today)

  // Active notices for this student
  const myNotices = (notices || []).filter(n => {
    if (n.expiryDate && new Date(n.expiryDate) < new Date()) return false
    if (n.targetRole && n.targetRole !== 'all' && n.targetRole !== 'student') return false
    if (n.targetDept && n.targetDept !== currentUser?.department) return false
    return true
  }).sort((a, b) => {
    const p = { Urgent: 0, High: 1, Normal: 2 }
    return (p[a.priority] ?? 2) - (p[b.priority] ?? 2) || (b.createdAt || 0) - (a.createdAt || 0)
  }).slice(0, 3) // show latest 3 on dashboard

  const recentAttendance = [...myAttendance].reverse().slice(0, 7)

  return (
    <div className="space-y-6">

      {/* Attendance Lock Warning */}
      {currentUser?.locked && (
        <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl px-5 py-4 flex items-start gap-3">
          <span className="text-2xl">🔒</span>
          <div>
            <p className="font-bold text-orange-700">Attendance Locked</p>
            <p className="text-orange-600 text-sm mt-0.5">Your attendance is currently locked by admin/HOD. You can still login and use all features, but attendance cannot be marked until unlocked.</p>
          </div>
        </div>
      )}

      {/* Welcome */}
      <div className={`rounded-2xl p-6 text-white ${rate >= 75 ? 'bg-gradient-to-r from-green-500 to-emerald-600' : rate >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-600' : 'bg-gradient-to-r from-red-500 to-rose-600'}`}>
        <h2 className="text-2xl font-bold mb-1">Hello, {currentUser?.name}! 👋</h2>

        {/* Department badge — prominent */}
        {currentUser?.department && (
          <div className="inline-flex items-center gap-2 bg-white bg-opacity-20 backdrop-blur rounded-xl px-3 py-1.5 mb-3">
            <span className="text-lg">🏛️</span>
            <span className="text-sm font-semibold text-white">{currentUser.department}</span>
          </div>
        )}

        <p className="text-white text-opacity-80 text-sm mb-4">
          Class: {currentUser?.class} &nbsp;•&nbsp; Roll No: {currentUser?.rollNo}
        </p>
        <div className="flex items-center gap-6">
          <div className="bg-white bg-opacity-20 rounded-xl px-5 py-3 text-center">
            <div className="text-4xl font-bold">{rate}%</div>
            <div className="text-xs text-white text-opacity-80">My Attendance</div>
          </div>
          <div className="text-sm text-white text-opacity-90">
            {rate >= 75 ? '✅ Great! Your attendance is on track.' : rate >= 50 ? '⚠️ Your attendance needs improvement.' : '❗ Low attendance! Please attend regularly.'}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Classes', value: total, icon: '📋', color: 'bg-blue-50 border-blue-200 text-blue-600' },
          { label: 'Present', value: present, icon: '✅', color: 'bg-green-50 border-green-200 text-green-600' },
          { label: 'Absent', value: absent, icon: '❌', color: 'bg-red-50 border-red-200 text-red-600' },
          { label: 'On Leave', value: leave, icon: '📝', color: 'bg-yellow-50 border-yellow-200 text-yellow-600' },
        ].map((s, i) => (
          <div key={i} className={`border rounded-2xl p-5 ${s.color}`}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="text-3xl font-bold">{s.value}</div>
            <div className="text-sm text-gray-600 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Today's Status + Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Today Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">📅 Today's Status</h3>
          {todayRecord.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-4xl mb-3">⏰</div>
              <p className="text-gray-500">No attendance marked for today yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayRecord.map((r, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                  <span className="text-sm font-medium text-gray-700">📚 {r.subject}</span>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                    r.status === 'Present' ? 'bg-green-100 text-green-700' :
                    r.status === 'Absent' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">⚡ Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/reports" className="bg-indigo-600 text-white rounded-xl p-4 flex items-center gap-3 hover:bg-indigo-700 transition-all">
              <span className="text-2xl">📊</span>
              <span className="text-sm font-medium">View Reports</span>
            </Link>
            <Link to="/leaves" className="bg-green-600 text-white rounded-xl p-4 flex items-center gap-3 hover:bg-green-700 transition-all">
              <span className="text-2xl">📝</span>
              <span className="text-sm font-medium">Apply Leave</span>
            </Link>
            <Link to="/notifications" className="bg-orange-500 text-white rounded-xl p-4 flex items-center gap-3 hover:bg-orange-600 transition-all">
              <span className="text-2xl">🔔</span>
              <div>
                <span className="text-sm font-medium">Notifications</span>
                {unreadNotifs > 0 && <span className="text-xs bg-white text-orange-600 rounded-full px-1.5 ml-1">{unreadNotifs}</span>}
              </div>
            </Link>
            <Link to="/profile" className="bg-purple-600 text-white rounded-xl p-4 flex items-center gap-3 hover:bg-purple-700 transition-all">
              <span className="text-2xl">👤</span>
              <span className="text-sm font-medium">My Profile</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Attendance */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-700">Recent Attendance</h3>
          <Link to="/reports" className="text-sm text-indigo-600 hover:underline">View All →</Link>
        </div>
        {recentAttendance.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No attendance records yet</p>
        ) : (
          <div className="space-y-2">
            {recentAttendance.map((a, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50">
                <div>
                  <span className="text-sm font-medium text-gray-700">{a.subject}</span>
                  <span className="text-xs text-gray-400 ml-2">{a.date}</span>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                  a.status === 'Present' ? 'bg-green-100 text-green-700' :
                  a.status === 'Absent' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notice Board */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            📢 Notice Board
            {myNotices.filter(n => n.priority === 'Urgent').length > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold animate-pulse">
                🚨 Urgent
              </span>
            )}
          </h3>
          <Link to="/my-notices" className="text-xs text-indigo-600 font-semibold hover:underline">
            View All →
          </Link>
        </div>

        {myNotices.length === 0 ? (
          <div className="text-center py-6 text-gray-400">
            <div className="text-3xl mb-2">📭</div>
            <p className="text-sm">No notices right now</p>
          </div>
        ) : (
          <div className="space-y-2">
            {myNotices.map(n => (
              <Link key={n.id} to="/my-notices"
                className={`block rounded-xl px-4 py-3 border-l-4 hover:opacity-90 transition-all ${
                  n.priority === 'Urgent' ? 'bg-red-50 border-red-500'
                  : n.priority === 'High'  ? 'bg-orange-50 border-orange-400'
                  : 'bg-indigo-50 border-indigo-400'
                }`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        n.priority === 'Urgent' ? 'bg-red-100 text-red-700'
                        : n.priority === 'High'  ? 'bg-orange-100 text-orange-700'
                        : 'bg-indigo-100 text-indigo-700'
                      }`}>{n.category}</span>
                    </div>
                    <p className="font-semibold text-gray-800 text-sm truncate">{n.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{n.body}</p>
                  </div>
                  <span className="text-gray-300 text-lg shrink-0">›</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">📅 {n.date}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
