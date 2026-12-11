import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function AdminDashboard() {
  const { students, teachers, classes, subjects, attendance, leaves, notices, currentUser } = useApp()

  const today = new Date().toISOString().split('T')[0]
  const todayAttendance = attendance.filter(a => a.date === today)
  const presentToday = todayAttendance.filter(a => a.status === 'Present').length
  const absentToday = todayAttendance.filter(a => a.status === 'Absent').length
  const leaveToday = todayAttendance.filter(a => a.status === 'Leave').length
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').length

  const overallRate = todayAttendance.length > 0
    ? Math.round((presentToday / todayAttendance.length) * 100)
    : 0

  const stats = [
    { label: 'Total Students', value: students.length, icon: '👨‍🎓', color: 'bg-blue-500',   link: '/students' },
    { label: 'Total Teachers', value: teachers.length, icon: '👨‍🏫', color: 'bg-purple-500', link: '/teachers' },
    { label: 'Classes',        value: classes.length,  icon: '🏫',    color: 'bg-green-500',  link: '/classes'  },
    { label: 'Subjects',       value: subjects.length, icon: '📚',    color: 'bg-yellow-500', link: '/subjects' },
  ]

  const attendanceStats = [
    { label: "Present Today", value: presentToday, icon: '✅', color: 'text-green-600', bg: 'bg-green-50 border-green-200' },
    { label: "Absent Today", value: absentToday, icon: '❌', color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
    { label: "On Leave", value: leaveToday, icon: '📝', color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' },
    { label: "Pending Leaves", value: pendingLeaves, icon: '⏳', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' },
  ]

  const quickActions = [
    { label: 'Mark Attendance', icon: '✅', link: '/attendance', color: 'bg-indigo-600' },
    { label: 'View Reports', icon: '📊', link: '/reports', color: 'bg-blue-600' },
    { label: 'Manage Leaves', icon: '📝', link: '/leaves', color: 'bg-green-600' },
    { label: 'Add Student', icon: '👨‍🎓', link: '/students', color: 'bg-purple-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">Welcome back, {currentUser?.name}! 👋</h2>
        <p className="text-indigo-200">Here's what's happening at school today.</p>
        <div className="mt-4 flex items-center gap-4">
          <div className="bg-white bg-opacity-20 rounded-xl px-4 py-2 text-center">
            <div className="text-3xl font-bold">{overallRate}%</div>
            <div className="text-xs text-indigo-200">Today's Attendance Rate</div>
          </div>
          <div className="text-sm text-indigo-200">
            <p>📅 {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Link key={i} to={s.link} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
            <div className={`w-12 h-12 ${s.color} rounded-xl flex items-center justify-center text-2xl mb-3`}>
              {s.icon}
            </div>
            <div className="text-2xl font-bold text-gray-800">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </Link>
        ))}
      </div>

      {/* Attendance Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Today's Attendance Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {attendanceStats.map((s, i) => (
            <div key={i} className={`border rounded-2xl p-5 ${s.bg}`}>
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-sm text-gray-600 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions + Recent Attendance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((a, i) => (
              <Link key={i} to={a.link} className={`${a.color} text-white rounded-xl p-4 flex items-center gap-3 hover:opacity-90 transition-all`}>
                <span className="text-2xl">{a.icon}</span>
                <span className="text-sm font-medium">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Today's Attendance</h3>
          <div className="space-y-3 max-h-56 overflow-y-auto">
            {todayAttendance.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">No attendance marked today</p>
            ) : (
              todayAttendance.map((a, i) => {
                const student = students.find(s => s.id === a.studentId)
                return (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                        {student?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{student?.name}</p>
                        <p className="text-xs text-gray-400">{student?.class} • {a.subject}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      a.status === 'Present' ? 'bg-green-100 text-green-700' :
                      a.status === 'Absent' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {a.status}
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Notice Board Quick View */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">📢 Notice Board</h3>
          <Link to="/notices" className="text-xs text-indigo-600 font-semibold hover:underline bg-indigo-50 px-3 py-1.5 rounded-lg">
            + Add Notice
          </Link>
        </div>
        {(!notices || notices.length === 0) ? (
          <div className="text-center py-6 text-gray-400">
            <div className="text-3xl mb-2">📭</div>
            <p className="text-sm">No notices published yet</p>
            <Link to="/notices" className="text-xs text-indigo-500 hover:underline mt-1 inline-block">Publish first notice →</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {[...notices].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 3).map(n => (
              <div key={n.id} className={`flex items-start gap-3 rounded-xl px-4 py-3 border-l-4 ${
                n.priority === 'Urgent' ? 'bg-red-50 border-red-500'
                : n.priority === 'High'  ? 'bg-orange-50 border-orange-400'
                : 'bg-indigo-50 border-indigo-400'
              }`}>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{n.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-400">{n.date}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      n.priority === 'Urgent' ? 'bg-red-100 text-red-700'
                      : n.priority === 'High' ? 'bg-orange-100 text-orange-700'
                      : 'bg-gray-100 text-gray-600'
                    }`}>{n.priority}</span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">{n.category}</span>
                  </div>
                </div>
              </div>
            ))}
            {notices.length > 3 && (
              <Link to="/notices" className="block text-center text-xs text-indigo-500 hover:underline pt-1">
                View all {notices.length} notices →
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
