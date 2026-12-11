import React, { useState } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

const emptyForm = { name: '', teacherId: '', department: '', subject: '', class: '', phone: '', email: '' }

export default function TeacherManagement() {
  const { teachers, classes, teacherPasswords, addTeacher, updateTeacher, deleteTeacher, adminSetTeacherPassword } = useApp()

  const [search, setSearch]         = useState('')
  const [showModal, setShowModal]   = useState(false)
  const [editingId, setEditingId]   = useState(null)
  const [form, setForm]             = useState(emptyForm)
  const [initPassword, setInitPassword] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)

  // Password modal
  const [pwModal, setPwModal]     = useState(null)
  const [newPw, setNewPw]         = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [showNewPw, setShowNewPw] = useState(false)
  const [pwError, setPwError]     = useState('')
  const [pwSuccess, setPwSuccess] = useState(false)

  const filtered = teachers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.teacherId.toLowerCase().includes(search.toLowerCase()) ||
    (t.subject || '').toLowerCase().includes(search.toLowerCase())
  )

  const openAdd  = () => { setForm(emptyForm); setInitPassword(''); setEditingId(null); setShowModal(true) }
  const openEdit = (t) => { setForm({ ...t }); setInitPassword(''); setEditingId(t.id); setShowModal(true) }
  const closeModal = () => { setShowModal(false); setEditingId(null); setForm(emptyForm); setInitPassword('') }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!editingId && !initPassword.trim()) {
      alert('Please set an initial password for the teacher.')
      return
    }
    if (editingId) updateTeacher(editingId, form)
    else addTeacher(form, initPassword.trim())
    closeModal()
  }

  const openPwModal  = (t) => { setPwModal(t); setNewPw(''); setConfirmPw(''); setShowNewPw(false); setPwError(''); setPwSuccess(false) }
  const closePwModal = () => { setPwModal(null); setPwError(''); setPwSuccess(false) }

  const handlePasswordSet = (e) => {
    e.preventDefault()
    setPwError('')
    if (newPw.length < 4)       { setPwError('Password must be at least 4 characters.'); return }
    if (newPw !== confirmPw)     { setPwError('Passwords do not match.'); return }
    adminSetTeacherPassword(pwModal.teacherId, newPw)
    setPwSuccess(true)
    setTimeout(() => closePwModal(), 1500)
  }

  const hasPassword = (teacherId) => !!teacherPasswords[teacherId]

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Teacher Management</h2>
          <p className="text-gray-500 text-sm">{teachers.length} teachers registered</p>
        </div>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-all">
          + Add Teacher
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <input
          type="text"
          placeholder="🔍 Search by name, Teacher ID, subject..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm w-full md:w-96 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['#', 'Teacher', 'Teacher ID', 'Department', 'Subject', 'Class', 'Phone', 'Login Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-gray-400">
                    <div className="text-4xl mb-3">👨‍🏫</div>
                    <p className="font-medium">No teachers yet</p>
                    <p className="text-xs mt-1">Click "Add Teacher" to create the first teacher account</p>
                  </td>
                </tr>
              ) : (
                filtered.map((t, i) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-gray-400">{i + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                          {t.name.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-800">{t.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-blue-700 font-semibold">{t.teacherId}</td>
                    <td className="px-5 py-4">
                      {t.department
                        ? <span className="bg-orange-50 text-orange-700 text-xs px-2 py-1 rounded-full font-medium">{t.department}</span>
                        : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{t.subject || '—'}</td>
                    <td className="px-5 py-4">
                      {t.class
                        ? <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium">{t.class}</span>
                        : <span className="text-gray-400">—</span>
                      }
                    </td>
                    <td className="px-5 py-4 text-gray-600">{t.phone || '—'}</td>
                    <td className="px-5 py-4">
                      {hasPassword(t.teacherId)
                        ? <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full font-semibold">✅ Active</span>
                        : <span className="bg-red-100 text-red-600 text-xs px-2.5 py-1 rounded-full font-semibold">⚠️ No Password</span>
                      }
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => openEdit(t)}     className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 font-medium">Edit</button>
                        <button onClick={() => openPwModal(t)}  className="text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg hover:bg-orange-100 font-medium">🔑 Password</button>
                        <button onClick={() => setConfirmDelete(t.id)} className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{editingId ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleSubmit} autoComplete="off" className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                  <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Teacher full name" />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Teacher ID *</label>
                  <input required value={form.teacherId} onChange={e => setForm({...form, teacherId: e.target.value})}
                    autoComplete="off"
                    readOnly={!!editingId}
                    className={`w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${editingId ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''}`}
                    placeholder="TCH001" />
                  {editingId && <p className="text-xs text-gray-400 mt-1">Teacher ID cannot be changed</p>}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Department *</label>
                  <select value={form.department} onChange={e => setForm({...form, department: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                    <option value="">— Select Department —</option>
                    {DEPARTMENTS.filter(d => d !== 'Other').map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Subject</label>
                  <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                    autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. Mathematics" />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                  <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                    autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="9876500001" />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                    autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="teacher@vsit.com" />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Assigned Class</label>
                  <select value={form.class} onChange={e => setForm({...form, class: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Select Class (optional)</option>
                    {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                {/* Initial password — only on Add */}
                {!editingId && (
                  <div className="col-span-2">
                    <div className="border-t border-dashed border-gray-200 pt-4 mt-2">
                      <label className="block text-xs font-semibold text-orange-600 mb-1">🔑 Set Login Password *</label>
                      <input
                        required
                        type="password"
                        value={initPassword}
                        onChange={e => setInitPassword(e.target.value)}
                        autoComplete="new-password"
                        className="w-full border-2 border-orange-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        placeholder="Set initial login password for this teacher"
                      />
                      <p className="text-xs text-gray-400 mt-1">Teacher will use Teacher ID + this password to login. They can reset it after login.</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-medium hover:bg-indigo-700">
                  {editingId ? 'Update Teacher' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Set / Change Password Modal (Admin only) ── */}
      {pwModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Set Teacher Password</h3>
                <p className="text-xs text-gray-500 mt-0.5">{pwModal.name} &nbsp;•&nbsp; <span className="font-mono font-semibold text-blue-700">{pwModal.teacherId}</span></p>
              </div>
              <button onClick={closePwModal} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handlePasswordSet} autoComplete="off" className="p-6 space-y-4">

              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm">
                <p className="text-amber-700 font-semibold text-xs mb-1">Current Password</p>
                <p className="font-mono text-amber-800 font-bold">{teacherPasswords[pwModal.teacherId] || '— Not set —'}</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">New Password *</label>
                <div className="relative">
                  <input required type={showNewPw ? 'text' : 'password'} value={newPw}
                    onChange={e => { setNewPw(e.target.value); setPwError('') }}
                    autoComplete="new-password"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    placeholder="Enter new password" />
                  <button type="button" onClick={() => setShowNewPw(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
                    {showNewPw ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Confirm Password *</label>
                <input required type="password" value={confirmPw}
                  onChange={e => { setConfirmPw(e.target.value); setPwError('') }}
                  autoComplete="new-password"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Confirm new password" />
              </div>

              {pwError   && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {pwError}</p>}
              {pwSuccess && <p className="text-green-600 text-sm bg-green-50 border border-green-200 rounded-xl px-3 py-2">✅ Password updated!</p>}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closePwModal} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 bg-orange-500 text-white py-2.5 rounded-xl font-semibold hover:bg-orange-600">🔑 Update Password</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
            <div className="text-5xl mb-4">🗑️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Teacher?</h3>
            <p className="text-gray-500 text-sm mb-6">Teacher login access will also be removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 border border-gray-200 py-2.5 rounded-xl text-gray-600 font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={() => { deleteTeacher(confirmDelete); setConfirmDelete(null) }} className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-medium hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
