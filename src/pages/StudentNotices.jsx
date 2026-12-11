import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

const categoryStyle = {
  General:   'bg-gray-100 text-gray-700',
  Exam:      'bg-purple-100 text-purple-700',
  Fee:       'bg-green-100 text-green-700',
  Holiday:   'bg-yellow-100 text-yellow-700',
  Event:     'bg-pink-100 text-pink-700',
  Important: 'bg-orange-100 text-orange-700',
  Urgent:    'bg-red-100 text-red-700',
}
const categoryIcon = {
  General: '📢', Exam: '📝', Fee: '💰', Holiday: '🎉', Event: '📅', Important: '⚠️', Urgent: '🚨'
}
const priorityBorder = {
  Normal: 'border-indigo-300',
  High:   'border-orange-400',
  Urgent: 'border-red-500',
}

export default function StudentNotices() {
  const { currentUser, notices } = useApp()
  const role = currentUser?.role
  const dept = currentUser?.department

  const [selectedNotice, setSelectedNotice] = useState(null)
  const [filterCat, setFilterCat]           = useState('All')

  // Filter notices relevant to this user
  const myNotices = notices.filter(n => {
    // Check expiry
    if (n.expiryDate && new Date(n.expiryDate) < new Date()) return false
    // Check target role
    if (n.targetRole && n.targetRole !== 'all' && n.targetRole !== role) return false
    // Check target department
    if (n.targetDept && n.targetDept !== dept) return false
    return true
  }).sort((a, b) => {
    // Sort: Urgent first, then High, then by date
    const pOrder = { Urgent: 0, High: 1, Normal: 2 }
    if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority]
    return (b.createdAt || 0) - (a.createdAt || 0)
  })

  const categories = ['All', ...new Set(myNotices.map(n => n.category))]

  const filtered = filterCat === 'All'
    ? myNotices
    : myNotices.filter(n => n.category === filterCat)

  const urgentCount = myNotices.filter(n => n.priority === 'Urgent').length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Notice Board</h2>
        <p className="text-gray-500 text-sm mt-1">
          {myNotices.length} active notice{myNotices.length !== 1 ? 's' : ''} for you
          {urgentCount > 0 && <span className="ml-2 bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs font-bold">🚨 {urgentCount} Urgent</span>}
        </p>
      </div>

      {/* Urgent notices banner */}
      {myNotices.filter(n => n.priority === 'Urgent').map(n => (
        <div key={n.id}
          onClick={() => setSelectedNotice(n)}
          className="bg-red-50 border-2 border-red-400 rounded-2xl px-5 py-4 cursor-pointer hover:bg-red-100 transition-colors animate-pulse">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚨</span>
            <div className="flex-1">
              <p className="font-black text-red-700 text-sm">URGENT NOTICE</p>
              <p className="text-red-800 font-semibold text-base">{n.title}</p>
              <p className="text-red-600 text-xs mt-0.5">{n.date} • Tap to read</p>
            </div>
          </div>
        </div>
      ))}

      {/* Category filter */}
      {categories.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {categories.map(c => (
            <button key={c} onClick={() => setFilterCat(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterCat === c ? 'bg-indigo-600 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {c !== 'All' && categoryIcon[c] ? categoryIcon[c] + ' ' : ''}{c}
            </button>
          ))}
        </div>
      )}

      {/* Notice Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">📭</div>
          <p className="font-semibold text-gray-500">No notices at the moment</p>
          <p className="text-gray-400 text-sm mt-1">Check back later for updates from admin</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(n => (
            <div key={n.id}
              onClick={() => setSelectedNotice(n)}
              className={`bg-white rounded-2xl shadow-sm border-l-4 p-4 cursor-pointer hover:shadow-md transition-all active:scale-[0.99] ${priorityBorder[n.priority] || 'border-indigo-300'}`}>
              <div className="flex items-start gap-3">
                <div className="text-2xl mt-0.5">{categoryIcon[n.category] || '📢'}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${categoryStyle[n.category] || 'bg-gray-100 text-gray-700'}`}>
                      {n.category}
                    </span>
                    {n.priority !== 'Normal' && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${n.priority === 'Urgent' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                        {n.priority === 'Urgent' ? '🚨' : '⚠️'} {n.priority}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-gray-800 text-sm leading-snug">{n.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{n.body}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span>📅 {n.date}</span>
                    {n.expiryDate && <span>⏳ Expires: {n.expiryDate}</span>}
                  </div>
                </div>
                <span className="text-gray-300 text-lg">›</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══ Notice Detail Modal ══ */}
      {selectedNotice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            {/* Header */}
            <div className={`p-5 rounded-t-3xl ${
              selectedNotice.priority === 'Urgent' ? 'bg-red-500'
              : selectedNotice.priority === 'High'  ? 'bg-orange-500'
              : 'bg-gradient-to-r from-indigo-600 to-purple-700'
            } text-white`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{categoryIcon[selectedNotice.category] || '📢'}</span>
                    <span className="bg-white bg-opacity-20 text-white text-xs px-2.5 py-1 rounded-full font-semibold">
                      {selectedNotice.category}
                    </span>
                    {selectedNotice.priority !== 'Normal' && (
                      <span className="bg-white bg-opacity-20 text-white text-xs px-2.5 py-1 rounded-full font-bold">
                        {selectedNotice.priority}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-black leading-snug">{selectedNotice.title}</h3>
                </div>
                <button onClick={() => setSelectedNotice(null)}
                  className="text-white text-opacity-70 hover:text-opacity-100 text-2xl leading-none ml-3">×</button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6">
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{selectedNotice.body}</p>

              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                {[
                  ['📅 Published',   selectedNotice.date],
                  selectedNotice.expiryDate ? ['⏳ Valid Until', selectedNotice.expiryDate] : null,
                  ['✍️ Issued By',   selectedNotice.createdBy || 'Administration'],
                  ['👥 Audience',    selectedNotice.targetRole === 'all' ? 'All Users' : selectedNotice.targetRole],
                  selectedNotice.targetDept ? ['🎓 Department', selectedNotice.targetDept] : null,
                ].filter(Boolean).map(([label, value]) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-gray-400">{label}</span>
                    <span className="font-semibold text-gray-700">{value}</span>
                  </div>
                ))}
              </div>

              <button onClick={() => setSelectedNotice(null)}
                className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
