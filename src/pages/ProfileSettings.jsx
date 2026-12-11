import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function ProfileSettings() {
  const {
    currentUser,
    adminProfile,
    updateAdminCredentials,
    studentResetPassword,
    teacherResetPassword,
    hodResetPassword,
  } = useApp()

  const isStudent = currentUser?.role === 'student'
  const isTeacher = currentUser?.role === 'teacher'
  const isAdmin   = currentUser?.role === 'admin'
  const isHod     = currentUser?.role === 'hod'

  const [activeTab, setActiveTab] = useState('profile')

  // ── Admin edit state ───────────────────────────────────────────────────────
  const [adminForm, setAdminForm] = useState({
    newName:     '',
    newEmail:    '',
    newPassword: '',
    confirmPassword: '',
    currentPassword: '',
  })
  const [showAdminCur,  setShowAdminCur]  = useState(false)
  const [showAdminNew,  setShowAdminNew]  = useState(false)
  const [adminError,    setAdminError]    = useState('')
  const [adminSuccess,  setAdminSuccess]  = useState('')

  const handleAdminUpdate = (e) => {
    e.preventDefault()
    setAdminError('')
    setAdminSuccess('')

    // At least one of name / email / password must be filled
    const hasName  = adminForm.newName.trim()
    const hasEmail = adminForm.newEmail.trim()
    const hasPw    = adminForm.newPassword.trim()

    if (!hasName && !hasEmail && !hasPw) {
      setAdminError('Please fill at least one field to update.')
      return
    }
    if (hasPw && adminForm.newPassword.length < 4) {
      setAdminError('New password must be at least 4 characters.')
      return
    }
    if (hasPw && adminForm.newPassword !== adminForm.confirmPassword) {
      setAdminError('New passwords do not match.')
      return
    }

    const result = updateAdminCredentials(adminForm.currentPassword, {
      newName:     hasName  ? adminForm.newName.trim()  : undefined,
      newEmail:    hasEmail ? adminForm.newEmail.trim() : undefined,
      newPassword: hasPw    ? adminForm.newPassword     : undefined,
    })

    if (!result.success) {
      setAdminError(result.msg)
      return
    }
    setAdminSuccess('Profile updated successfully!')
    setAdminForm({ newName: '', newEmail: '', newPassword: '', confirmPassword: '', currentPassword: '' })
    setTimeout(() => setAdminSuccess(''), 4000)
  }

  // ── Teacher / Student password reset state ────────────────────────────────
  const [pwForm, setPwForm]       = useState({ current: '', newPass: '', confirm: '' })
  const [showCur, setShowCur]     = useState(false)
  const [showNew, setShowNew]     = useState(false)
  const [pwError, setPwError]     = useState('')
  const [pwSuccess, setPwSuccess] = useState(false)

  const handlePasswordReset = (e) => {
    e.preventDefault()
    setPwError('')
    if (pwForm.newPass.length < 4) { setPwError('New password must be at least 4 characters.'); return }
    if (pwForm.newPass !== pwForm.confirm) { setPwError('Passwords do not match.'); return }

    let result
    if (isStudent) result = studentResetPassword(currentUser.rollNo,   pwForm.current, pwForm.newPass)
    if (isTeacher) result = teacherResetPassword(currentUser.teacherId, pwForm.current, pwForm.newPass)
    if (isHod)     result = hodResetPassword(currentUser.hodId,         pwForm.current, pwForm.newPass)

    if (!result?.success) { setPwError(result?.msg || 'Something went wrong.'); return }
    setPwSuccess(true)
    setPwForm({ current: '', newPass: '', confirm: '' })
    setTimeout(() => setPwSuccess(false), 4000)
  }

  // ── Profile info rows ─────────────────────────────────────────────────────
  const infoItems = isAdmin
    ? [
        { label: 'Name',       value: currentUser?.name       },
        { label: 'Email',      value: currentUser?.email      },
        { label: 'Role',       value: 'Administrator'         },
        { label: 'College ID', value: adminProfile?.collegeId },
      ]
    : isHod
    ? [
        { label: 'Full Name',   value: currentUser?.name       },
        { label: 'HOD ID',      value: currentUser?.hodId      },
        { label: 'Department',  value: currentUser?.department },
        { label: 'Phone',       value: currentUser?.phone || '—' },
      ]
    : isTeacher
    ? [
        { label: 'Full Name',  value: currentUser?.name        },
        { label: 'Teacher ID', value: currentUser?.teacherId   },
        { label: 'Department', value: currentUser?.department  || '—' },
        { label: 'Subject',    value: currentUser?.subject     || '—' },
        { label: 'Class',      value: currentUser?.class       || '—' },
        { label: 'Phone',      value: currentUser?.phone       || '—' },
      ]
    : [
        { label: 'Full Name',    value: currentUser?.name        },
        { label: 'Roll Number',  value: currentUser?.rollNo      },
        { label: 'Department',   value: currentUser?.department  || '—' },
        { label: 'Class',        value: currentUser?.class       },
        { label: 'Phone',        value: currentUser?.phone       || '—' },
        { label: 'Parent Name',  value: currentUser?.parentName  || '—' },
        { label: 'Parent Phone', value: currentUser?.parentPhone || '—' },
      ]

  const bannerGradient = isAdmin
    ? 'from-violet-600 to-purple-700'
    : isHod
    ? 'from-orange-500 to-amber-600'
    : isTeacher
    ? 'from-blue-600 to-cyan-600'
    : 'from-emerald-600 to-teal-600'

  const identifierSub = isAdmin
    ? currentUser?.email
    : isHod
    ? `HOD ID: ${currentUser?.hodId}`
    : isTeacher
    ? `Teacher ID: ${currentUser?.teacherId}`
    : `Roll No: ${currentUser?.rollNo}`

  // Tabs
  const tabs = isAdmin
    ? [{ key: 'profile', label: '👤 Profile' }, { key: 'edit', label: '✏️ Edit Credentials' }]
    : [{ key: 'profile', label: '👤 Profile' }, { key: 'password', label: '🔒 Reset Password' }]

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Profile & Settings</h2>
        <p className="text-gray-500 text-sm">Manage your account information</p>
      </div>

      {/* Banner */}
      <div className={`rounded-2xl p-6 text-white bg-gradient-to-r ${bannerGradient}`}>
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-4xl font-black">
            {currentUser?.name?.charAt(0)}
          </div>
          <div>
            <h3 className="text-2xl font-bold">{currentUser?.name}</h3>
            <p className="text-white text-opacity-80 text-sm font-mono font-semibold mt-0.5">{identifierSub}</p>
            <span className="inline-block mt-2 bg-white bg-opacity-20 text-white text-xs px-3 py-1 rounded-full font-semibold capitalize">
              {currentUser?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-gray-100 rounded-xl p-1 w-fit">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === t.key ? 'bg-white shadow text-indigo-700' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Profile View Tab ── */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-700 mb-5">Profile Information</h3>
          <div className="space-y-1">
            {infoItems.map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500 font-medium w-36 shrink-0">{item.label}</span>
                <span className="text-sm text-gray-800 font-semibold text-right">{item.value}</span>
              </div>
            ))}
          </div>
          {(isStudent || isTeacher) && (
            <div className="mt-5 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700">
              ℹ️ To update profile details, contact the admin.
            </div>
          )}
        </div>
      )}

      {/* ── Admin: Edit Credentials Tab ── */}
      {activeTab === 'edit' && isAdmin && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-start gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-xl shrink-0">✏️</div>
            <div>
              <h3 className="font-bold text-gray-800">Edit Login Credentials</h3>
              <p className="text-xs text-gray-500 mt-0.5">Change your name, email or password. Fill only what you want to change.</p>
            </div>
          </div>

          {/* Current values */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-6 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Current Values</p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Name</span>
              <span className="font-semibold text-gray-800">{adminProfile.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Email</span>
              <span className="font-semibold text-gray-800">{adminProfile.email}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Password</span>
              <span className="font-semibold text-gray-800 tracking-widest">••••••••</span>
            </div>
          </div>

          <form onSubmit={handleAdminUpdate} autoComplete="off" className="space-y-4">
            <input type="text"     style={{ display: 'none' }} name="prevent_af"  readOnly />
            <input type="password" style={{ display: 'none' }} name="prevent_paf" readOnly />

            {/* New Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">New Name <span className="text-gray-400 font-normal">(leave blank to keep current)</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">👤</span>
                <input
                  type="text"
                  value={adminForm.newName}
                  onChange={e => { setAdminForm({...adminForm, newName: e.target.value}); setAdminError('') }}
                  autoComplete="off"
                  className="w-full border-2 border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-violet-500"
                  placeholder={adminProfile.name}
                />
              </div>
            </div>

            {/* New Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">New Email <span className="text-gray-400 font-normal">(leave blank to keep current)</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">✉️</span>
                <input
                  type="email"
                  value={adminForm.newEmail}
                  onChange={e => { setAdminForm({...adminForm, newEmail: e.target.value}); setAdminError('') }}
                  autoComplete="off"
                  className="w-full border-2 border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-violet-500"
                  placeholder={adminProfile.email}
                />
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">New Password <span className="text-gray-400 font-normal">(leave blank to keep current)</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">🔒</span>
                <input
                  type={showAdminNew ? 'text' : 'password'}
                  value={adminForm.newPassword}
                  onChange={e => { setAdminForm({...adminForm, newPassword: e.target.value}); setAdminError('') }}
                  autoComplete="new-password"
                  className="w-full border-2 border-gray-200 rounded-xl pl-10 pr-11 py-3 text-sm focus:outline-none focus:border-violet-500"
                  placeholder="Enter new password"
                />
                <button type="button" onClick={() => setShowAdminNew(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showAdminNew ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Confirm New Password — only show if new password filled */}
            {adminForm.newPassword && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Confirm New Password</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">🔒</span>
                  <input
                    type="password"
                    value={adminForm.confirmPassword}
                    onChange={e => { setAdminForm({...adminForm, confirmPassword: e.target.value}); setAdminError('') }}
                    autoComplete="new-password"
                    className="w-full border-2 border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-violet-500"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
            )}

            {/* Divider */}
            <div className="border-t border-dashed border-gray-200 pt-4">
              <label className="block text-xs font-semibold text-orange-600 mb-1.5">🔑 Current Password (required to save changes) *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">🔓</span>
                <input
                  required
                  type={showAdminCur ? 'text' : 'password'}
                  value={adminForm.currentPassword}
                  onChange={e => { setAdminForm({...adminForm, currentPassword: e.target.value}); setAdminError('') }}
                  autoComplete="off"
                  className="w-full border-2 border-orange-200 rounded-xl pl-10 pr-11 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  placeholder="Enter your current password to confirm"
                />
                <button type="button" onClick={() => setShowAdminCur(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showAdminCur ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {adminError   && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {adminError}</div>}
            {adminSuccess && <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ {adminSuccess}</div>}

            <button type="submit"
              className="w-full bg-gradient-to-r from-violet-600 to-purple-700 text-white py-3.5 rounded-xl font-bold text-sm hover:shadow-lg hover:scale-[1.01] transition-all">
              💾 Save Changes
            </button>
          </form>
        </div>
      )}

      {/* ── Teacher / Student: Password Reset Tab ── */}
      {activeTab === 'password' && (isTeacher || isStudent || isHod) && (
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-start gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-xl shrink-0">🔒</div>
            <div>
              <h3 className="font-bold text-gray-800">Reset Your Password</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {isTeacher ? 'Enter current password to set a new one. Admin can also reset it.'
                : isHod ? 'Enter current password to set a new one. Admin can also reset it.'
                : 'Enter current password to set a new one. If forgotten, contact admin.'}
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordReset} autoComplete="off" className="space-y-4">
            <input type="password" style={{ display: 'none' }} autoComplete="new-password" readOnly />

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Current Password *</label>
              <div className="relative">
                <input required type={showCur ? 'text' : 'password'} value={pwForm.current}
                  onChange={e => { setPwForm({...pwForm, current: e.target.value}); setPwError('') }}
                  autoComplete="off"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-orange-400"
                  placeholder="Enter your current password" />
                <button type="button" onClick={() => setShowCur(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showCur ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">New Password *</label>
              <div className="relative">
                <input required type={showNew ? 'text' : 'password'} value={pwForm.newPass}
                  onChange={e => { setPwForm({...pwForm, newPass: e.target.value}); setPwError('') }}
                  autoComplete="new-password"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:border-orange-400"
                  placeholder="Enter new password (min 4 chars)" />
                <button type="button" onClick={() => setShowNew(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showNew ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Confirm New Password *</label>
              <input required type="password" value={pwForm.confirm}
                onChange={e => { setPwForm({...pwForm, confirm: e.target.value}); setPwError('') }}
                autoComplete="new-password"
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-400"
                placeholder="Confirm new password" />
            </div>

            {pwError   && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {pwError}</div>}
            {pwSuccess && <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm">✅ Password changed successfully!</div>}

            <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-bold text-sm transition-all shadow-sm">
              🔒 Reset Password
            </button>
          </form>

          <div className="mt-5 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-700">
            ⚠️ {isStudent ? 'Forgot your password? Ask admin to reset it from Student Management.'
               : isHod    ? 'Forgot your password? Ask admin to reset it from HOD Management.'
               : 'Forgot your password? Ask admin to reset it from Teacher Management.'}
          </div>
        </div>
      )}
    </div>
  )
}
