import React, { useState } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

const CATEGORIES = ['General', 'Exam', 'Fee', 'Holiday', 'Event', 'Important', 'Urgent']
const PRIORITIES = ['Normal', 'High', 'Urgent']

const priorityStyle = {
  Normal: 'bg-blue-100 text-blue-700',
  High:   'bg-orange-100 text-orange-700',
  Urgent: 'bg-red-100 text-red-700',
}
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

const emptyForm = {
  title: '', body: '', category: 'General', priority: 'Normal',
  targetRole: 'all', targetDept: '', expiryDate: '',
}

export default function NoticeBoard() {
  const { notices, addNotice, updateNotice, deleteNotice, adminState } = useApp()
  const { currentUser } = useApp()

  const [showForm, setShowForm]       = useState(false)
  const [editId, setEditId]           = useState(null)
  const [form, setForm]               = useState(emptyForm)
  const [formError, setFormError]     = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [filterCat, setFilterCat]     = useState('All')
  const [search, setSearch]           = useState('')

  const sortedNotices = [...notices].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  const filtered = sortedNotices.filter(n => {
    const matchCat = filterCat === 'All' || n.category === filterCat
    const matchSearch = !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.body.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const openAdd = () => { setForm(emptyForm); setEditId(null); setFormError(''); setShowForm(true) }

  const openEdit = (n) => {
    setForm({ title: n.title, body: n.body, category: n.category, priority: n.priority,
      targetRole: n.targetRole || 'all', targetDept: n.targetDept || '', expiryDate: n.expiryDate || '' })
    setEditId(n.id); setFormError(''); setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setFormError('')
    if (!form.title.trim()) { setFormError('Title is required.'); return }
    if (!form.body.trim())  { setFormError('Notice content is required.'); return }
    const data = { ...form, createdBy: currentUser?.name || 'Admin' }
    if (editId) await updateNotice(editId, data)
    else        await addNotice(data)
    setShowForm(false); setForm(emptyForm); setEditId(null)
  }

  const isExpired = (n) => n.expiryDate && new Date(n.expiryDate) < new Date()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Notice Board</h2>
          <p className="text-gray-500 text-sm mt-1">Publish notices for students, teachers or all users.</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow hover:shadow-md hover:scale-[1.02] transition-all">
          📢 Add Notice
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Notices', value: notices.length,                                        color: 'text-indigo-700', bg: 'bg-indigo-50', icon: '📢' },
          { label: 'Active',        value: notices.filter(n => !isExpired(n)).length,              color: 'text-green-700',  bg: 'bg-green-50',  icon: '✅' },
          { label: 'Urgent',        value: notices.filter(n => n.priority === 'Urgent').length,    color: 'text-red-700',    bg: 'bg-red-50',    icon: '🚨' },
          { label: 'Expired',       value: notices.filter(n => isExpired(n)).length,               color: 'text-gray-500',   bg: 'bg-gray-100',  icon: '🗓️' },
        ].map(card => (
          <div key={card.label} className={`${card.bg} rounded-2xl p-4`}>
            <div className="text-2xl mb-1">{card.icon}</div>
            <div className={`text-2xl font-black ${card.color}`}>{card.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search notices..."
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm flex-1 min-w-48 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <div className="flex gap-1.5 flex-wrap">
          {['All', ...CATEGORIES].map(c => (
            <button key={c} onClick={() => setFilterCat(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterCat === c ? 'bg-indigo-600 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {c !== 'All' ? categoryIcon[c] + ' ' : ''}{c}
            </button>
          ))}
        </div>
      </div>

      {/* Notice List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">📭</div>
          <p className="font-semibold text-gray-500">No notices found</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Notice" to publish one</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(n => (
            <div key={n.id} className={`bg-white rounded-2xl shadow-sm border-l-4 p-5 transition-all hover:shadow-md ${
              n.priority === 'Urgent' ? 'border-red-500' : n.priority === 'High' ? 'border-orange-400' : 'border-indigo-400'
            } ${isExpired(n) ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${categoryStyle[n.category] || 'bg-gray-100 text-gray-700'}`}>
                      {categoryIcon[n.category]} {n.category}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${priorityStyle[n.priority]}`}>
                      {n.priority}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                      👥 {n.targetRole === 'all' ? 'Everyone' : n.targetRole === 'student' ? 'Students' : n.targetRole === 'teacher' ? 'Teachers' : n.targetRole}
                    </span>
                    {n.targetDept && (
                      <span className="text-xs bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full font-medium">🎓 {n.targetDept}</span>
                    )}
                    {isExpired(n) && <span className="text-xs bg-gray-200 text-gray-500 px-2 py-1 rounded-full">Expired</span>}
                  </div>
                  <h3 className="font-bold text-gray-800 text-base mb-1">{n.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{n.body}</p>
                  <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-400">
                    <span>📅 {n.date}</span>
                    {n.expiryDate && <span>⏳ Expires: {n.expiryDate}</span>}
                    <span>✍️ {n.createdBy || 'Admin'}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button onClick={() => openEdit(n)}
                    className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-medium">✏️ Edit</button>
                  <button onClick={() => setDeleteConfirm(n.id)}
                    className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium">🗑️ Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══ ADD / EDIT MODAL ══ */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">{editId ? '✏️ Edit Notice' : '📢 Add New Notice'}</h3>
              <button onClick={() => { setShowForm(false); setForm(emptyForm); setEditId(null) }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notice Title *</label>
                <input type="text" value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Exam Schedule Released" />
              </div>

              {/* Body */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notice Content *</label>
                <textarea value={form.body}
                  onChange={e => setForm({...form, body: e.target.value})}
                  rows={5}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Write your full notice here..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Priority</label>
                  <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>

                {/* Target Role */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Show to</label>
                  <select value={form.targetRole} onChange={e => setForm({...form, targetRole: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option value="all">Everyone</option>
                    <option value="student">Students Only</option>
                    <option value="teacher">Teachers Only</option>
                    <option value="hod">HODs Only</option>
                  </select>
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Expiry Date <span className="text-gray-400 font-normal">(optional)</span></label>
                  <input type="date" value={form.expiryDate}
                    onChange={e => setForm({...form, expiryDate: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              {/* Department Filter */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Department <span className="text-gray-400 font-normal">(leave empty for all)</span></label>
                <select value={form.targetDept} onChange={e => setForm({...form, targetDept: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                  <option value="">— All Departments —</option>
                  {DEPARTMENTS.filter(d => d !== 'Other').map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {formError}</div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setForm(emptyForm); setEditId(null) }}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-3 rounded-xl font-semibold text-sm hover:shadow-md transition-all">
                  {editId ? '💾 Save Changes' : '📢 Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ DELETE CONFIRM ══ */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-5xl mb-4">🗑️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Notice?</h3>
            <p className="text-sm text-gray-500 mb-6">This notice will be removed for all users.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
              <button onClick={async () => { await deleteNotice(deleteConfirm); setDeleteConfirm(null) }}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold text-sm hover:bg-red-600">
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
