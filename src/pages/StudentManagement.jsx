import React, { useState } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

const emptyForm = { name: '', rollNo: '', class: '', section: '', department: '', assignedTeacherId: '', email: '', phone: '', parentName: '', parentPhone: '' }

export default function StudentManagement() {
  const { students, classes, teachers, hods, studentPasswords, addStudent, updateStudent, deleteStudent, adminSetStudentPassword, lockStudent, unlockStudent, marks, deleteMark } = useApp()

  const [search, setSearch]           = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [showModal, setShowModal]     = useState(false)
  const [editingId, setEditingId]     = useState(null)
  const [form, setForm]               = useState(emptyForm)
  const [initPassword, setInitPassword] = useState('')  // only on add
  const [confirmDelete, setConfirmDelete] = useState(null)

  // Password modal state
  const [pwModal, setPwModal]       = useState(null)
  const [newPw, setNewPw]           = useState('')
  const [confirmPw, setConfirmPw]   = useState('')
  const [showNewPw, setShowNewPw]   = useState(false)
  const [pwError, setPwError]       = useState('')
  const [pwSuccess, setPwSuccess]   = useState(false)

  // Marks view modal
  const [marksModal, setMarksModal] = useState(null)

  const filtered = students.filter(s =>
    (s.name.toLowerCase().includes(search.toLowerCase()) ||
     s.rollNo.toLowerCase().includes(search.toLowerCase()) ||
     (s.email || '').toLowerCase().includes(search.toLowerCase())) &&
    (filterClass ? s.class === filterClass : true)
  )

  const openAdd  = () => { setForm(emptyForm); setInitPassword(''); setEditingId(null); setShowModal(true) }
  const openEdit = (s) => { setForm({ ...s }); setInitPassword(''); setEditingId(s.id); setShowModal(true) }
  const closeModal = () => { setShowModal(false); setEditingId(null); setForm(emptyForm); setInitPassword('') }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingId) {
      updateStudent(editingId, form)
    } else {
      if (!initPassword.trim()) {
        alert('Please set an initial password for the student.')
        return
      }
      addStudent(form, initPassword.trim())
    }
    closeModal()
  }

  // Password modal handlers
  const openPwModal = (student) => {
    setPwModal(student)
    setNewPw('')
    setConfirmPw('')
    setShowNewPw(false)
    setPwError('')
    setPwSuccess(false)
  }
  const closePwModal = () => { setPwModal(null); setPwError(''); setPwSuccess(false) }

  const handlePasswordSet = (e) => {
    e.preventDefault()
    setPwError('')
    if (newPw.length < 4) { setPwError('Password must be at least 4 characters.'); return }
    if (newPw !== confirmPw) { setPwError('Passwords do not match.'); return }
    adminSetStudentPassword(pwModal.rollNo, newPw)
    setPwSuccess(true)
    setNewPw('')
    setConfirmPw('')
    setTimeout(() => { closePwModal() }, 1500)
  }

  const hasPassword = (rollNo) => !!studentPasswords[rollNo]

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Student Management</h2>
          <p className="text-gray-500 text-sm">{students.length} students enrolled</p>
        </div>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-all">
          + Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="🔍 Search by name, roll no..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm flex-1 min-w-48 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={filterClass}
          onChange={e => setFilterClass(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Classes</option>
          {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
        {(search || filterClass) && (
          <button onClick={() => { setSearch(''); setFilterClass('') }} className="text-sm text-gray-500 hover:text-red-500 px-3">✕ Clear</button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['#', 'Student', 'Roll No', 'Class', 'Section', 'Department', 'Teacher', 'Phone', 'Parent', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={11} className="text-center py-10 text-gray-400">No students found</td></tr>
              ) : (
                filtered.map((s, i) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-gray-400">{i + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                          {s.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{s.name}</p>
                          <p className="text-xs text-gray-400">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-gray-700 font-semibold">{s.rollNo}</td>
                    <td className="px-5 py-4">
                      <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">{s.class}</span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{s.section || '—'}</td>
                    <td className="px-5 py-4">
                      {s.department
                        ? <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium">{s.department}</span>
                        : <span className="text-gray-400 text-xs">—</span>
                      }
                    </td>
                    <td className="px-5 py-4 text-gray-600 text-xs">{s.assignedTeacherId || '—'}</td>
                    <td className="px-5 py-4 text-gray-600">{s.phone || '—'}</td>
                    <td className="px-5 py-4 text-gray-600">{s.parentName || '—'}</td>
                    <td className="px-5 py-4">
                      {s.locked
                        ? <span className="bg-red-100 text-red-700 text-xs px-2.5 py-1 rounded-full font-semibold">🔒 Locked</span>
                        : hasPassword(s.rollNo)
                        ? <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 w-fit">✅ Active</span>
                        : <span className="bg-red-100 text-red-600 text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 w-fit">⚠️ No Password</span>
                      }
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => openEdit(s)} className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 font-medium">Edit</button>
                        <button onClick={() => openPwModal(s)} className="text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg hover:bg-orange-100 font-medium">🔑 Password</button>
                        <button onClick={() => s.locked ? unlockStudent(s.id) : lockStudent(s.id)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium ${s.locked ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}>
                          {s.locked ? '🔓 Unlock' : '🔒 Lock'}
                        </button>
                        <button onClick={() => setMarksModal(s)} className="text-xs bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-lg hover:bg-yellow-100 font-medium">📝 Marks</button>
                        <button onClick={() => setConfirmDelete(s.id)} className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium">Delete</button>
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
              <h3 className="text-lg font-bold text-gray-800">{editingId ? 'Edit Student' : 'Add New Student'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleSubmit} autoComplete="off" className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                  <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    autoComplete="off" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Student name" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Roll No *</label>
                  <input required value={form.rollNo} onChange={e => setForm({...form, rollNo: e.target.value})}
                    autoComplete="off" readOnly={!!editingId}
                    className={`w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${editingId ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : ''}`}
                    placeholder="S001" />
                  {editingId && <p className="text-xs text-gray-400 mt-1">Roll No cannot be changed</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Class *</label>
                  <select required value={form.class} onChange={e => setForm({...form, class: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Section</label>
                  <input value={form.section} onChange={e => setForm({...form, section: e.target.value})}
                    autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. A, B, C" />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Department *</label>
                  <select required value={form.department} onChange={e => setForm({...form, department: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Assign Teacher</label>
                  <select value={form.assignedTeacherId} onChange={e => setForm({...form, assignedTeacherId: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">— None —</option>
                    {/* HODs */}
                    {Object.values(hods).filter(h => !form.department || h.department === form.department).map(h => (
                      <option key={h.hodId} value={h.hodId}>🎓 {h.name} — HOD ({h.hodId})</option>
                    ))}
                    {/* Teachers */}
                    {teachers.filter(t => !form.department || t.department === form.department).map(t => (
                      <option key={t.id} value={t.teacherId}>👨‍🏫 {t.name} ({t.teacherId})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                    autoComplete="off" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="student@vsit.com" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                  <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                    autoComplete="off" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="9876543210" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Parent Name</label>
                  <input value={form.parentName} onChange={e => setForm({...form, parentName: e.target.value})}
                    autoComplete="off" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Parent name" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Parent Phone</label>
                  <input value={form.parentPhone} onChange={e => setForm({...form, parentPhone: e.target.value})}
                    autoComplete="off" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Parent phone number" />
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
                        placeholder="Set initial password for student login"
                      />
                      <p className="text-xs text-gray-400 mt-1">Student will use Roll No + this password to login.</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-medium hover:bg-indigo-700">
                  {editingId ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Set / Change Password Modal (Admin) ── */}
      {pwModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">Set Student Password</h3>
                <p className="text-xs text-gray-500 mt-0.5">{pwModal.name} &nbsp;•&nbsp; <span className="font-mono font-semibold">{pwModal.rollNo}</span></p>
              </div>
              <button onClick={closePwModal} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handlePasswordSet} autoComplete="off" className="p-6 space-y-4">

              {/* Current password display (admin can see) */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm">
                <p className="text-amber-700 font-semibold text-xs mb-1">Current Password</p>
                <p className="font-mono text-amber-800 font-bold">{studentPasswords[pwModal.rollNo] || '— Not set —'}</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">New Password *</label>
                <div className="relative">
                  <input
                    required
                    type={showNewPw ? 'text' : 'password'}
                    value={newPw}
                    onChange={e => { setNewPw(e.target.value); setPwError('') }}
                    autoComplete="new-password"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    placeholder="Enter new password"
                  />
                  <button type="button" onClick={() => setShowNewPw(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
                    {showNewPw ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Confirm Password *</label>
                <input
                  required
                  type="password"
                  value={confirmPw}
                  onChange={e => { setConfirmPw(e.target.value); setPwError('') }}
                  autoComplete="new-password"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Confirm new password"
                />
              </div>

              {pwError   && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {pwError}</p>}
              {pwSuccess && <p className="text-green-600 text-sm bg-green-50 border border-green-200 rounded-xl px-3 py-2">✅ Password updated successfully!</p>}

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={closePwModal} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 bg-orange-500 text-white py-2.5 rounded-xl font-semibold hover:bg-orange-600">
                  🔑 Update Password
                </button>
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
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Student?</h3>
            <p className="text-gray-500 text-sm mb-6">Student login access will also be removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 border border-gray-200 py-2.5 rounded-xl text-gray-600 font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={() => { deleteStudent(confirmDelete); setConfirmDelete(null) }} className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-medium hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Marks View Modal (Admin) ── */}
      {marksModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">📝 Marks — {marksModal.name}</h3>
                <p className="text-xs text-gray-500">Roll No: {marksModal.rollNo}</p>
              </div>
              <button onClick={() => setMarksModal(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            {marks.filter(m => m.studentId === marksModal.id).length === 0
              ? <p className="text-center text-gray-400 py-8">No marks recorded yet.</p>
              : <div className="space-y-2">
                  {marks.filter(m => m.studentId === marksModal.id).map(m => (
                    <div key={m.id} className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{m.subject}</p>
                        <p className="text-xs text-gray-400">{m.examType} • {m.date}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-black text-lg ${(m.marks / m.maxMarks) >= 0.75 ? 'text-green-600' : (m.marks / m.maxMarks) >= 0.5 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {m.marks}<span className="text-xs font-normal text-gray-400">/{m.maxMarks}</span>
                        </span>
                        <button onClick={() => deleteMark(m.id)} className="text-red-400 hover:text-red-600 text-xs">🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
            }
            <button onClick={() => setMarksModal(null)} className="mt-5 w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium hover:bg-gray-50">Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
