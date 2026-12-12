import React, { useState } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

// Shared notice page for HOD and Teacher (can add + view their own notices)
const CATEGORIES = ['General', 'Exam', 'Fee', 'Holiday', 'Event', 'Important', 'Urgent']
const PRIORITIES = ['Normal', 'High', 'Urgent']

const categoryStyle = {
  General:'bg-gray-100 text-gray-700', Exam:'bg-purple-100 text-purple-700',
  Fee:'bg-green-100 text-green-700', Holiday:'bg-yellow-100 text-yellow-700',
  Event:'bg-pink-100 text-pink-700', Important:'bg-orange-100 text-orange-700',
  Urgent:'bg-red-100 text-red-700',
}
const categoryIcon = {
  General:'📢', Exam:'📝', Fee:'💰', Holiday:'🎉', Event:'📅', Important:'⚠️', Urgent:'🚨'
}
const priorityBorder = { Normal:'border-indigo-300', High:'border-orange-400', Urgent:'border-red-500' }

export default function NoticePage() {
  const { currentUser, notices, addNotice, updateNotice, deleteNotice, noticeReads, markNoticeRead, isNoticeRead } = useApp()

  const role = currentUser?.role
  const dept = currentUser?.department
  const userId = currentUser?.teacherId || currentUser?.hodId || currentUser?.id

  // Notices this user can see
  const myNotices = notices.filter(n => {
    if (n.expiryDate && new Date(n.expiryDate) < new Date()) return false
    if (n.targetRole && n.targetRole !== 'all' && n.targetRole !== role) return false
    if (n.targetDept && n.targetDept !== dept) return false
    return true
  }).sort((a, b) => {
    const p = { Urgent:0, High:1, Normal:2 }
    return (p[a.priority]??2) - (p[b.priority]??2) || (b.createdAt||0) - (a.createdAt||0)
  })

  // Notices posted by this user
  const myPosted = notices.filter(n => n.createdById === userId)
    .sort((a,b) => (b.createdAt||0) - (a.createdAt||0))

  const unreadCount = myNotices.filter(n => !isNoticeRead(n.id, userId)).length

  const [activeTab, setActiveTab] = useState('board')  // board | post
  const [selectedNotice, setSelectedNotice] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({
    title:'', body:'', category:'General', priority:'Normal',
    targetRole:'student', targetDept: dept || '', expiryDate:''
  })
  const [formError, setFormError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const openAdd = () => {
    setForm({ title:'', body:'', category:'General', priority:'Normal', targetRole:'student', targetDept: dept||'', expiryDate:'' })
    setEditId(null); setFormError(''); setShowForm(true)
  }
  const openEdit = (n) => {
    setForm({ title:n.title, body:n.body, category:n.category, priority:n.priority,
      targetRole:n.targetRole||'student', targetDept:n.targetDept||dept||'', expiryDate:n.expiryDate||'' })
    setEditId(n.id); setFormError(''); setShowForm(true)
  }
  const handleSubmit = async (e) => {
    e.preventDefault(); setFormError('')
    if (!form.title.trim()) { setFormError('Title is required.'); return }
    if (!form.body.trim())  { setFormError('Content is required.'); return }
    const data = { ...form, createdBy: currentUser?.name, createdById: userId, createdByRole: role }
    if (editId) await updateNotice(editId, data)
    else        await addNotice(data)
    setShowForm(false)
  }

  const handleOpen = (n) => {
    setSelectedNotice(n)
    markNoticeRead(n.id, userId)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Notice Board</h2>
          <p className="text-gray-500 text-sm mt-0.5">
            {unreadCount > 0
              ? <span className="text-red-600 font-semibold">🔴 {unreadCount} unread notice{unreadCount>1?'s':''}</span>
              : 'All caught up ✅'}
          </p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow hover:shadow-md transition-all">
          📢 Post Notice
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {[
          { key:'board', label:`📋 Notice Board`, count: unreadCount },
          { key:'post',  label:`✍️ My Posts`,    count: myPosted.length },
        ].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeTab===t.key ? 'bg-white shadow text-indigo-700' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t.label}
            {t.count > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                t.key==='board' && unreadCount>0 ? 'bg-red-500 text-white' : 'bg-indigo-100 text-indigo-700'
              }`}>{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Board Tab ── */}
      {activeTab === 'board' && (
        myNotices.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-gray-500 font-semibold">No notices for you right now</p>
          </div>
        ) : (
          <div className="space-y-3">
            {myNotices.map(n => {
              const read = isNoticeRead(n.id, userId)
              return (
                <div key={n.id} onClick={() => handleOpen(n)}
                  className={`bg-white rounded-2xl shadow-sm border-l-4 p-4 cursor-pointer hover:shadow-md transition-all ${priorityBorder[n.priority]||'border-indigo-300'} ${!read ? 'ring-2 ring-indigo-100' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      <span className="text-2xl">{categoryIcon[n.category]||'📢'}</span>
                      {!read && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap gap-1.5 mb-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${categoryStyle[n.category]||'bg-gray-100 text-gray-700'}`}>
                          {n.category}
                        </span>
                        {n.priority !== 'Normal' && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${n.priority==='Urgent'?'bg-red-100 text-red-700':'bg-orange-100 text-orange-700'}`}>
                            {n.priority}
                          </span>
                        )}
                        {!read && <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-bold">New</span>}
                      </div>
                      <h3 className={`text-sm leading-snug ${!read ? 'font-black text-gray-900' : 'font-semibold text-gray-700'}`}>{n.title}</h3>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-1">{n.body}</p>
                      <div className="flex gap-3 mt-1.5 text-xs text-gray-400">
                        <span>📅 {n.date}</span>
                        <span>✍️ {n.createdBy}</span>
                      </div>
                    </div>
                    <span className="text-gray-300 text-lg">›</span>
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}

      {/* ── My Posts Tab ── */}
      {activeTab === 'post' && (
        myPosted.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
            <div className="text-5xl mb-3">✍️</div>
            <p className="text-gray-500 font-semibold">You haven't posted any notices yet</p>
            <button onClick={openAdd} className="mt-3 text-indigo-600 text-sm font-semibold hover:underline">Post your first notice →</button>
          </div>
        ) : (
          <div className="space-y-3">
            {myPosted.map(n => (
              <div key={n.id} className={`bg-white rounded-2xl shadow-sm border-l-4 p-4 ${priorityBorder[n.priority]||'border-indigo-300'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex flex-wrap gap-1.5 mb-1.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${categoryStyle[n.category]||'bg-gray-100 text-gray-700'}`}>{categoryIcon[n.category]} {n.category}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${n.priority==='Urgent'?'bg-red-100 text-red-700':n.priority==='High'?'bg-orange-100 text-orange-700':'bg-gray-100 text-gray-600'}`}>{n.priority}</span>
                      <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">👥 {n.targetRole==='all'?'Everyone':n.targetRole}</span>
                    </div>
                    <h3 className="font-bold text-gray-800 text-sm">{n.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>
                    <p className="text-xs text-gray-400 mt-1">📅 {n.date}{n.expiryDate ? ` · Expires: ${n.expiryDate}` : ''}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button onClick={() => openEdit(n)} className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg font-medium">✏️</button>
                    <button onClick={() => setDeleteConfirm(n.id)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 rounded-lg font-medium">🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* ══ Notice Detail Modal ══ */}
      {selectedNotice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className={`p-5 rounded-t-3xl ${
              selectedNotice.priority==='Urgent' ? 'bg-red-500' : selectedNotice.priority==='High' ? 'bg-orange-500' : 'bg-gradient-to-r from-indigo-600 to-purple-700'
            } text-white`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{categoryIcon[selectedNotice.category]||'📢'}</span>
                    <span className="bg-white bg-opacity-20 text-white text-xs px-2.5 py-1 rounded-full font-semibold">{selectedNotice.category}</span>
                    {selectedNotice.priority !== 'Normal' && (
                      <span className="bg-white bg-opacity-20 text-white text-xs px-2.5 py-1 rounded-full font-bold">{selectedNotice.priority}</span>
                    )}
                  </div>
                  <h3 className="text-xl font-black">{selectedNotice.title}</h3>
                </div>
                <button onClick={() => setSelectedNotice(null)} className="text-white text-opacity-70 hover:text-opacity-100 text-2xl ml-3">×</button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{selectedNotice.body}</p>
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                {[
                  ['📅 Published', selectedNotice.date],
                  selectedNotice.expiryDate ? ['⏳ Expires', selectedNotice.expiryDate] : null,
                  ['✍️ Posted by', selectedNotice.createdBy || 'Administration'],
                  ['👥 Audience', selectedNotice.targetRole==='all'?'All Users':selectedNotice.targetRole==='student'?'Students':selectedNotice.targetRole==='teacher'?'Teachers':'HODs'],
                  selectedNotice.targetDept ? ['🎓 Department', selectedNotice.targetDept] : null,
                ].filter(Boolean).map(([l,v]) => (
                  <div key={l} className="flex justify-between text-sm">
                    <span className="text-gray-400">{l}</span>
                    <span className="font-semibold text-gray-700">{v}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => setSelectedNotice(null)}
                className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ══ ADD/EDIT FORM MODAL ══ */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">{editId ? '✏️ Edit Notice' : '📢 Post New Notice'}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title:e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="Notice title" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Content *</label>
                <textarea value={form.body} onChange={e => setForm({...form, body:e.target.value})} rows={5}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Write notice content..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm({...form, category:e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Priority</label>
                  <select value={form.priority} onChange={e => setForm({...form, priority:e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Show to</label>
                  <select value={form.targetRole} onChange={e => setForm({...form, targetRole:e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option value="all">Everyone</option>
                    <option value="student">Students Only</option>
                    <option value="teacher">Teachers Only</option>
                    <option value="hod">HODs Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate:e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Department <span className="text-gray-400 font-normal">(empty = all)</span></label>
                <select value={form.targetDept} onChange={e => setForm({...form, targetDept:e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                  <option value="">— All Departments —</option>
                  {DEPARTMENTS.filter(d=>d!=='Other').map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              {formError && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {formError}</div>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit"
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-3 rounded-xl font-semibold text-sm">
                  {editId ? '💾 Save' : '📢 Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-5xl mb-4">🗑️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Notice?</h3>
            <p className="text-sm text-gray-500 mb-6">This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
              <button onClick={async () => { await deleteNotice(deleteConfirm); setDeleteConfirm(null) }}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold text-sm hover:bg-red-600">🗑️ Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
