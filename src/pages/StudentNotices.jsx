import React, { useState, useEffect } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

const categoryStyle = {
  General:   'bg-gray-100 text-gray-700',
  Exam:      'bg-purple-100 text-purple-700',
  Fee:       'bg-green-100 text-green-700',
  Holiday:   'bg-yellow-100 text-yellow-700',
  Event:     'bg-pink-100 text-pink-700',
  Important: 'bg-orange-100 text-orange-700',
  Urgent:    'bg-red-100 text-red-700',
}
const categoryIcon = { General:'📢', Exam:'📝', Fee:'💰', Holiday:'🎉', Event:'📅', Important:'⚠️', Urgent:'🚨' }
const CATEGORIES   = ['General','Exam','Fee','Holiday','Event','Important','Urgent']
const PRIORITIES   = ['Normal','High','Urgent']

export default function StudentNotices() {
  const { currentUser, notices, addNotice, deleteNotice, noticeReads, markNoticeRead } = useApp()

  const role   = currentUser?.role
  const dept   = currentUser?.department
  const userId = currentUser?.id || currentUser?.rollNo || currentUser?.teacherId || currentUser?.hodId || 'admin'
  const canPost = role === 'hod' || role === 'teacher' // HOD and Teacher can post notices

  const [selectedNotice, setSelectedNotice] = useState(null)
  const [filterCat, setFilterCat]           = useState('All')
  const [showForm, setShowForm]             = useState(false)
  const [form, setForm]                     = useState({ title:'', body:'', category:'General', priority:'Normal', targetRole:'student', targetDept: dept || '', expiryDate:'' })
  const [formError, setFormError]           = useState('')

  // All notices relevant to this user
  const myNotices = notices.filter(n => {
    if (n.expiryDate && new Date(n.expiryDate) < new Date()) return false
    if (n.targetRole && n.targetRole !== 'all' && n.targetRole !== role) return false
    if (n.targetDept && n.targetDept !== dept) return false
    return true
  }).sort((a, b) => {
    const p = { Urgent:0, High:1, Normal:2 }
    return (p[a.priority]??2) - (p[b.priority]??2) || (b.createdAt||0) - (a.createdAt||0)
  })

  const readIds       = (noticeReads || {})[userId] || []
  const unreadNotices = myNotices.filter(n => !readIds.includes(n.id))

  // Mark all as read when page opens
  useEffect(() => {
    if (myNotices.length > 0 && markNoticeRead) {
      markNoticeRead(userId, myNotices.map(n => n.id))
    }
  }, [notices])

  const categories = ['All', ...new Set(myNotices.map(n => n.category))]
  const filtered   = filterCat === 'All' ? myNotices : myNotices.filter(n => n.category === filterCat)

  const handleAddNotice = async (e) => {
    e.preventDefault(); setFormError('')
    if (!form.title.trim()) { setFormError('Title is required.'); return }
    if (!form.body.trim())  { setFormError('Content is required.'); return }
    await addNotice({ ...form, createdBy: currentUser?.name, createdByRole: role, createdById: userId })
    setShowForm(false)
    setForm({ title:'', body:'', category:'General', priority:'Normal', targetRole:'student', targetDept: dept || '', expiryDate:'' })
  }

  const openNotice = (n) => {
    setSelectedNotice(n)
    if (markNoticeRead) markNoticeRead(userId, [n.id])
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Notice Board</h2>
          <p className="text-gray-500 text-sm mt-1">
            {myNotices.length} notice{myNotices.length !== 1 ? 's' : ''}
            {unreadNotices.length > 0 && (
              <span className="ml-2 bg-red-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                🔴 {unreadNotices.length} New
              </span>
            )}
          </p>
        </div>
        {/* HOD and Teacher can post notices */}
        {canPost && (
          <button onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white px-4 py-2 rounded-xl font-semibold text-sm shadow hover:shadow-md">
            📢 Post Notice
          </button>
        )}
      </div>

      {/* Urgent banners */}
      {unreadNotices.filter(n => n.priority === 'Urgent').map(n => (
        <div key={n.id} onClick={() => openNotice(n)}
          className="bg-red-50 border-2 border-red-400 rounded-2xl px-5 py-4 cursor-pointer hover:bg-red-100 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚨</span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-black text-red-700 text-sm">URGENT NOTICE</p>
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              </div>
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
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${filterCat === c ? 'bg-indigo-600 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {c !== 'All' && categoryIcon[c] ? categoryIcon[c]+' ' : ''}{c}
            </button>
          ))}
        </div>
      )}

      {/* Notice Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">📭</div>
          <p className="font-semibold text-gray-500">No notices at the moment</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(n => {
            const isUnread = !readIds.includes(n.id)
            return (
              <div key={n.id} onClick={() => openNotice(n)}
                className={`bg-white rounded-2xl shadow-sm border-l-4 p-4 cursor-pointer hover:shadow-md transition-all active:scale-[0.99] relative ${
                  n.priority === 'Urgent' ? 'border-red-500' : n.priority === 'High' ? 'border-orange-400' : 'border-indigo-400'
                }`}>
                {/* Unread red dot */}
                {isUnread && (
                  <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full shadow-md"></span>
                )}
                <div className="flex items-start gap-3 pr-4">
                  <div className="text-2xl mt-0.5">{categoryIcon[n.category] || '📢'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${categoryStyle[n.category] || 'bg-gray-100 text-gray-700'}`}>
                        {n.category}
                      </span>
                      {n.priority !== 'Normal' && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${n.priority === 'Urgent' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                          {n.priority === 'Urgent' ? '🚨' : '⚠️'} {n.priority}
                        </span>
                      )}
                      {isUnread && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">New</span>}
                    </div>
                    <h3 className={`text-sm leading-snug ${isUnread ? 'font-black text-gray-900' : 'font-bold text-gray-800'}`}>{n.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <span>📅 {n.date}</span>
                      <span>✍️ {n.createdBy || 'Administration'}</span>
                    </div>
                  </div>
                  <span className="text-gray-300 text-lg self-center">›</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══ POST NOTICE MODAL (HOD/Teacher) ══ */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">📢 Post Notice</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleAddNotice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="Notice title..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Content *</label>
                <textarea value={form.body} onChange={e => setForm({...form, body: e.target.value})} rows={4}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Write notice content..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Priority</label>
                  <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Show to</label>
                  <select value={form.targetRole} onChange={e => setForm({...form, targetRole: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option value="all">Everyone</option>
                    <option value="student">Students Only</option>
                    <option value="teacher">Teachers Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>
              {formError && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {formError}</div>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit"
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-3 rounded-xl font-semibold text-sm">
                  📢 Post Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ NOTICE DETAIL MODAL ══ */}
      {selectedNotice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className={`p-5 rounded-t-3xl ${
              selectedNotice.priority === 'Urgent' ? 'bg-red-500'
              : selectedNotice.priority === 'High'  ? 'bg-orange-500'
              : 'bg-gradient-to-r from-indigo-600 to-purple-700'
            } text-white`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{categoryIcon[selectedNotice.category] || '📢'}</span>
                    <span className="bg-white bg-opacity-20 text-white text-xs px-2.5 py-1 rounded-full font-semibold">{selectedNotice.category}</span>
                    {selectedNotice.priority !== 'Normal' && (
                      <span className="bg-white bg-opacity-20 text-white text-xs px-2.5 py-1 rounded-full font-bold">{selectedNotice.priority}</span>
                    )}
                  </div>
                  <h3 className="text-xl font-black leading-snug">{selectedNotice.title}</h3>
                </div>
                <button onClick={() => setSelectedNotice(null)} className="text-white text-opacity-70 hover:text-opacity-100 text-2xl leading-none ml-3">×</button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{selectedNotice.body}</p>
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                {[
                  ['📅 Published',  selectedNotice.date],
                  selectedNotice.expiryDate ? ['⏳ Valid Until', selectedNotice.expiryDate] : null,
                  ['✍️ Posted By',  selectedNotice.createdBy || 'Administration'],
                  ['👥 Audience',   selectedNotice.targetRole === 'all' ? 'All Users' : selectedNotice.targetRole],
                ].filter(Boolean).map(([label, value]) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-gray-400">{label}</span>
                    <span className="font-semibold text-gray-700">{value}</span>
                  </div>
                ))}
              </div>
              {/* HOD/Teacher can delete their own notices */}
              {canPost && selectedNotice.createdById === userId && (
                <button onClick={async () => { await deleteNotice(selectedNotice.id); setSelectedNotice(null) }}
                  className="mt-4 w-full bg-red-50 text-red-600 border border-red-200 py-2.5 rounded-xl font-semibold text-sm hover:bg-red-100">
                  🗑️ Delete This Notice
                </button>
              )}
              <button onClick={() => setSelectedNotice(null)}
                className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
