import React, { useState } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

export default function HODManagement() {
  const { hods, hodPasswords, addHod, updateHod, deleteHod, adminSetHodPassword } = useApp()

  const hodList = Object.values(hods)

  // ── Add / Edit form state ─────────────────────────────────────────────────
  const [showForm, setShowForm]     = useState(false)
  const [editHodId, setEditHodId]   = useState(null)
  const [form, setForm]             = useState({ hodId: '', name: '', department: '', phone: '' })
  const [initPw, setInitPw]         = useState('')
  const [showPw, setShowPw]         = useState(false)
  const [formError, setFormError]   = useState('')

  // ── Password modal state ──────────────────────────────────────────────────
  const [pwModal, setPwModal]       = useState(null) // hodId or null
  const [newPw, setNewPw]           = useState('')
  const [showNewPw, setShowNewPw]   = useState(false)
  const [pwError, setPwError]       = useState('')
  const [pwSuccess, setPwSuccess]   = useState(false)

  // ── Delete confirm ────────────────────────────────────────────────────────
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const resetForm = () => {
    setForm({ hodId: '', name: '', department: '', phone: '' })
    setInitPw(''); setShowPw(false); setFormError(''); setEditHodId(null)
  }

  const openAdd = () => { resetForm(); setShowForm(true) }

  const openEdit = (hod) => {
    setForm({ hodId: hod.hodId, name: hod.name, department: hod.department, phone: hod.phone || '' })
    setInitPw(''); setShowPw(false); setFormError(''); setEditHodId(hod.hodId)
    setShowForm(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.hodId.trim())       { setFormError('HOD ID is required.'); return }
    if (!form.name.trim())        { setFormError('Name is required.'); return }
    if (!form.department)         { setFormError('Department is required.'); return }
    if (!editHodId && !initPw.trim()) { setFormError('Initial password is required.'); return }
    if (!editHodId && initPw.length < 4) { setFormError('Password must be at least 4 characters.'); return }

    const idKey = form.hodId.trim().toUpperCase()

    if (!editHodId) {
      // Check duplicate
      if (hods[idKey]) { setFormError('HOD ID already exists.'); return }
      addHod({ hodId: idKey, name: form.name.trim(), department: form.department, phone: form.phone.trim() }, initPw)
    } else {
      updateHod(editHodId, { name: form.name.trim(), department: form.department, phone: form.phone.trim() })
    }
    setShowForm(false)
    resetForm()
  }

  const handleSetPassword = (e) => {
    e.preventDefault()
    setPwError('')
    if (!newPw.trim() || newPw.length < 4) { setPwError('Password must be at least 4 characters.'); return }
    adminSetHodPassword(pwModal, newPw)
    setPwSuccess(true)
    setTimeout(() => { setPwModal(null); setNewPw(''); setPwSuccess(false); setShowNewPw(false) }, 1500)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">HOD Management</h2>
          <p className="text-gray-500 text-sm mt-1">Manage Heads of Department — only admin can create HOD accounts.</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow hover:shadow-md hover:scale-[1.02] transition-all">
          ➕ Add HOD
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-orange-600">{hodList.length}</p>
          <p className="text-sm text-gray-500 mt-1">Total HODs</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <p className="text-2xl font-bold text-amber-600">{DEPARTMENTS.length - 1}</p>
          <p className="text-sm text-gray-500 mt-1">Departments</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {hodList.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">🎓</div>
            <p className="font-semibold text-gray-500">No HODs added yet</p>
            <p className="text-sm mt-1">Click "Add HOD" to create a HOD account</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                  <th className="px-5 py-3 text-left">HOD ID</th>
                  <th className="px-5 py-3 text-left">Name</th>
                  <th className="px-5 py-3 text-left">Department</th>
                  <th className="px-5 py-3 text-left">Phone</th>
                  <th className="px-5 py-3 text-left">Password</th>
                  <th className="px-5 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {hodList.map(hod => (
                  <tr key={hod.hodId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-mono font-bold text-orange-700 bg-orange-50 px-2 py-1 rounded-lg text-xs">{hod.hodId}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center font-bold text-orange-700 text-sm">
                          {hod.name.charAt(0)}
                        </div>
                        <span className="font-semibold text-gray-800">{hod.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="bg-amber-50 text-amber-700 text-xs px-2 py-1 rounded-full font-medium">{hod.department}</span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{hod.phone || '—'}</td>
                    <td className="px-5 py-4">
                      {hodPasswords[hod.hodId]
                        ? <span className="text-green-600 font-mono text-xs bg-green-50 px-2 py-1 rounded-lg">Set ✓</span>
                        : <span className="text-red-500 text-xs bg-red-50 px-2 py-1 rounded-lg">Not set</span>
                      }
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(hod)}
                          className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-medium transition-colors">
                          ✏️ Edit
                        </button>
                        <button onClick={() => { setPwModal(hod.hodId); setNewPw(''); setPwError(''); setPwSuccess(false) }}
                          className="text-xs bg-orange-50 text-orange-700 hover:bg-orange-100 px-3 py-1.5 rounded-lg font-medium transition-colors">
                          🔑 Password
                        </button>
                        <button onClick={() => setDeleteConfirm(hod.hodId)}
                          className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium transition-colors">
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-7">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">{editHodId ? '✏️ Edit HOD' : '➕ Add New HOD'}</h3>
              <button onClick={() => { setShowForm(false); resetForm() }} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">HOD ID *</label>
                <input type="text" value={form.hodId}
                  onChange={e => { setForm({...form, hodId: e.target.value.toUpperCase()}); setFormError('') }}
                  disabled={!!editHodId}
                  autoComplete="off"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400 disabled:bg-gray-50 disabled:text-gray-400 font-mono"
                  placeholder="e.g. HOD001" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Full Name *</label>
                <input type="text" value={form.name}
                  onChange={e => { setForm({...form, name: e.target.value}); setFormError('') }}
                  autoComplete="off"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400"
                  placeholder="e.g. Dr. Ramesh Kumar" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Department *</label>
                <select value={form.department}
                  onChange={e => { setForm({...form, department: e.target.value}); setFormError('') }}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400 bg-white">
                  <option value="">— Select Department —</option>
                  {DEPARTMENTS.filter(d => d !== 'Other').map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Phone</label>
                <input type="text" value={form.phone}
                  onChange={e => setForm({...form, phone: e.target.value})}
                  autoComplete="off"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400"
                  placeholder="Optional" />
              </div>

              {!editHodId && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Initial Password *</label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} value={initPw}
                      onChange={e => { setInitPw(e.target.value); setFormError('') }}
                      autoComplete="new-password"
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-orange-400"
                      placeholder="Set initial password (min 4 chars)" />
                    <button type="button" onClick={() => setShowPw(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPw ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
              )}

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {formError}</div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); resetForm() }}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-gradient-to-r from-orange-500 to-amber-600 text-white py-3 rounded-xl font-semibold text-sm hover:shadow-md transition-all">
                  {editHodId ? '💾 Save Changes' : '➕ Add HOD'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Password Modal ── */}
      {pwModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">🔑 Set HOD Password</h3>
              <button onClick={() => { setPwModal(null); setNewPw(''); setPwError(''); setPwSuccess(false); setShowNewPw(false) }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>

            <p className="text-sm text-gray-500 mb-5">
              Setting password for <span className="font-bold text-orange-700">{pwModal}</span> — {hods[pwModal]?.name}
            </p>

            {pwSuccess ? (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-4 text-sm text-center font-semibold">
                ✅ Password updated successfully!
              </div>
            ) : (
              <form onSubmit={handleSetPassword} autoComplete="off" className="space-y-4">
                <div className="relative">
                  <input type={showNewPw ? 'text' : 'password'} value={newPw}
                    onChange={e => { setNewPw(e.target.value); setPwError('') }}
                    autoComplete="new-password"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-orange-400"
                    placeholder="Enter new password (min 4 chars)" />
                  <button type="button" onClick={() => setShowNewPw(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showNewPw ? '🙈' : '👁️'}
                  </button>
                </div>
                {pwError && <div className="text-red-500 text-sm">⚠️ {pwError}</div>}
                <div className="flex gap-3">
                  <button type="button" onClick={() => { setPwModal(null); setNewPw(''); setPwError(''); setShowNewPw(false) }}
                    className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 bg-orange-500 text-white py-3 rounded-xl font-semibold text-sm hover:bg-orange-600 transition-colors">
                    🔑 Set Password
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete HOD?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Delete <span className="font-bold text-red-600">{deleteConfirm}</span> — {hods[deleteConfirm]?.name}? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={() => { deleteHod(deleteConfirm); setDeleteConfirm(null) }}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold text-sm hover:bg-red-600 transition-colors">
                🗑️ Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
