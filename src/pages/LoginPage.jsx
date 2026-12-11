import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function LoginPage() {
  const { login, createAdmin, adminCreated } = useApp()
  const navigate = useNavigate()

  // 'login' | 'create'
  const [mode, setMode] = useState('login')

  // ── Login state ───────────────────────────────────────────────────────────
  const [role, setRole]                 = useState('admin')
  const [identifier, setIdentifier]     = useState('')
  const [password, setPassword]         = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError]     = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  // ── Create Admin state ────────────────────────────────────────────────────
  const [createForm, setCreateForm] = useState({
    collegeId: '', name: '', email: '', password: '', confirmPassword: '',
  })
  const [showCollegeId,  setShowCollegeId]  = useState(false)
  const [showCreatePw,   setShowCreatePw]   = useState(false)
  const [createError,    setCreateError]    = useState('')
  const [createLoading,  setCreateLoading]  = useState(false)

  const roles = [
    { key: 'admin',   label: 'Admin',   icon: '👑',  color: 'from-violet-600 to-purple-700', inputLabel: 'Admin Email',   inputPlaceholder: 'Enter admin email',                  inputType: 'email', inputIcon: '✉️', hint: null },
    { key: 'hod',     label: 'HOD',     icon: '🎓',  color: 'from-orange-500 to-amber-600',  inputLabel: 'HOD ID',       inputPlaceholder: 'Enter your HOD ID (e.g. HOD001)',    inputType: 'text',  inputIcon: '🪪', hint: 'Use the HOD ID and password assigned by admin.' },
    { key: 'teacher', label: 'Teacher', icon: '👨‍🏫', color: 'from-blue-600 to-cyan-600',     inputLabel: 'Teacher ID',   inputPlaceholder: 'Enter your Teacher ID (e.g. TCH001)', inputType: 'text',  inputIcon: '🪪', hint: 'Use the Teacher ID and password assigned by admin.' },
    { key: 'student', label: 'Student', icon: '👨‍🎓', color: 'from-emerald-600 to-teal-600', inputLabel: 'Roll Number',  inputPlaceholder: 'Enter your Roll Number (e.g. S001)', inputType: 'text',  inputIcon: '🪪', hint: 'Use the Roll Number and password set by admin.' },
  ]
  const activeRole = roles.find(r => r.key === role)

  const leftContent = {
    admin:   { heading: 'Manage your\ninstitute smartly',  desc: 'Full control over students, teachers, classes, attendance and all reports.', pills: ['Dashboard', 'Students', 'Teachers', 'Reports', 'Leaves'] },
    hod:     { heading: 'Head of\nDepartment Portal',      desc: 'View your department teachers and students, monitor attendance and department data.', pills: ['Dept. Teachers', 'Dept. Students', 'Reports', 'Profile'] },
    teacher: { heading: 'Track student\nattendance easily', desc: 'Mark attendance, manage leave requests and generate class reports.', pills: ['Mark Attendance', 'Reports', 'Leave Approval', 'Notifications'] },
    student: { heading: 'Monitor your\nown attendance',    desc: 'Check attendance, apply for leave and get instant notifications.', pills: ['My Attendance', 'Apply Leave', 'Reports', 'Notifications'] },
  }
  const panel = mode === 'create' ? leftContent.admin : leftContent[role]
  const panelColor = mode === 'create' ? 'from-violet-600 to-purple-700' : activeRole.color

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleRoleChange = (r) => {
    setRole(r); setIdentifier(''); setPassword(''); setLoginError('')
  }

  const handleLogin = (e) => {
    e.preventDefault()
    if (!identifier.trim()) { setLoginError('This field is required.'); return }
    setLoginLoading(true); setLoginError('')
    setTimeout(() => {
      const result = login(identifier.trim(), password, role)
      if (result.success) navigate('/dashboard')
      else setLoginError(result.msg || 'Invalid credentials.')
      setLoginLoading(false)
    }, 700)
  }

  const handleCreate = (e) => {
    e.preventDefault()
    setCreateError('')
    if (!createForm.collegeId.trim()) { setCreateError('College ID is required.'); return }
    if (!createForm.name.trim())      { setCreateError('Name is required.'); return }
    if (!createForm.email.trim())     { setCreateError('Email is required.'); return }
    if (createForm.password.length < 4) { setCreateError('Password must be at least 4 characters.'); return }
    if (createForm.password !== createForm.confirmPassword) { setCreateError('Passwords do not match.'); return }

    setCreateLoading(true)
    setTimeout(() => {
      const result = createAdmin(
        createForm.collegeId.trim(),
        createForm.name.trim(),
        createForm.email.trim(),
        createForm.password,
      )
      if (result.success) {
        // Auto-switch to login after account created
        setMode('login')
        setRole('admin')
        setIdentifier(createForm.email.trim())
        setPassword('')
        setLoginError('')
        setCreateForm({ collegeId: '', name: '', email: '', password: '', confirmPassword: '' })
      } else {
        setCreateError(result.msg)
      }
      setCreateLoading(false)
    }, 700)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">

      {/* ── Form panel (full width, centered) ── */}
      <div className="w-full max-w-md px-6 py-10">
        <div className="w-full">

          {/* College name header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="text-3xl">🎓</span>
            </div>
            <h1 className="text-xl font-bold text-gray-800 leading-tight">Virendra Swaroop Institute of Technology</h1>
            <p className="text-xs text-gray-400 mt-1 tracking-wide uppercase">Attendance Management System</p>
          </div>

          {/* ═══════════════ CREATE ADMIN MODE ═══════════════ */}
          {mode === 'create' ? (
            <>
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-gray-900">Create Admin Account</h2>
                <p className="text-gray-500 mt-1 text-sm">Set up your institute admin account for the first time.</p>
              </div>

              {/* Info banner */}
              <div className="flex items-start gap-2 bg-violet-50 border border-violet-200 rounded-2xl px-4 py-3 mb-6 text-sm text-violet-700">
                <span className="text-lg leading-none mt-0.5">🔐</span>
                <span>You will need the <strong>College ID</strong> provided by your institution to proceed.</span>
              </div>

              <form onSubmit={handleCreate} autoComplete="off" className="space-y-4">
                <input type="text" style={{ display: 'none' }} name="prevent_af" readOnly />
                <input type="password" style={{ display: 'none' }} name="prevent_paf" readOnly />

                {/* College ID — secret field */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">College ID <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">🏛️</span>
                    <input
                      type={showCollegeId ? 'text' : 'password'}
                      value={createForm.collegeId}
                      onChange={e => { setCreateForm({...createForm, collegeId: e.target.value}); setCreateError('') }}
                      required
                      autoComplete="off"
                      name="vsit_college_id"
                      className="w-full border-2 border-gray-200 rounded-2xl pl-11 pr-11 py-3.5 text-sm focus:outline-none focus:border-violet-500 bg-white"
                      placeholder="Enter secret College ID"
                    />
                    <button type="button" onClick={() => setShowCollegeId(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showCollegeId ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                {/* Admin Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">👤</span>
                    <input
                      type="text"
                      value={createForm.name}
                      onChange={e => { setCreateForm({...createForm, name: e.target.value}); setCreateError('') }}
                      required autoComplete="off" name="vsit_admin_name"
                      className="w-full border-2 border-gray-200 rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-violet-500 bg-white"
                      placeholder="e.g. Dr. Amit Sharma"
                    />
                  </div>
                </div>

                {/* Admin Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Login Email <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">✉️</span>
                    <input
                      type="email"
                      value={createForm.email}
                      onChange={e => { setCreateForm({...createForm, email: e.target.value}); setCreateError('') }}
                      required autoComplete="off" name="vsit_admin_email"
                      className="w-full border-2 border-gray-200 rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-violet-500 bg-white"
                      placeholder="e.g. admin@vsit.com"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Set Password <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">🔒</span>
                    <input
                      type={showCreatePw ? 'text' : 'password'}
                      value={createForm.password}
                      onChange={e => { setCreateForm({...createForm, password: e.target.value}); setCreateError('') }}
                      required autoComplete="new-password" name="vsit_admin_pw"
                      className="w-full border-2 border-gray-200 rounded-2xl pl-11 pr-11 py-3.5 text-sm focus:outline-none focus:border-violet-500 bg-white"
                      placeholder="Set a strong password (min 4 chars)"
                    />
                    <button type="button" onClick={() => setShowCreatePw(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showCreatePw ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 select-none">🔒</span>
                    <input
                      type="password"
                      value={createForm.confirmPassword}
                      onChange={e => { setCreateForm({...createForm, confirmPassword: e.target.value}); setCreateError('') }}
                      required autoComplete="new-password" name="vsit_admin_cpw"
                      className="w-full border-2 border-gray-200 rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-violet-500 bg-white"
                      placeholder="Confirm your password"
                    />
                  </div>
                </div>

                {createError && (
                  <div className="flex items-center gap-2 bg-red-50 border-2 border-red-100 text-red-600 rounded-2xl px-4 py-3 text-sm">
                    <span>⚠️</span><span>{createError}</span>
                  </div>
                )}

                <button type="submit" disabled={createLoading}
                  className="w-full bg-gradient-to-r from-violet-600 to-purple-700 text-white py-4 rounded-2xl font-bold text-sm shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all disabled:opacity-70 disabled:scale-100">
                  {createLoading
                    ? <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                        </svg>
                        Creating Account...
                      </span>
                    : '🎓 Create Admin Account'
                  }
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-500">
                Already have an account?{' '}
                <button onClick={() => { setMode('login'); setCreateError('') }} className="text-indigo-600 font-semibold hover:underline">
                  Sign In →
                </button>
              </p>
            </>

          ) : (
          /* ═══════════════ LOGIN MODE ═══════════════ */
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
                <p className="text-gray-500 mt-1 text-sm">Sign in to your account to continue</p>
              </div>

              {/* Role tabs */}
              <div className="flex gap-1.5 mb-6 p-1 bg-gray-200 rounded-2xl">
                {roles.map(r => (
                  <button key={r.key} onClick={() => handleRoleChange(r.key)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      role === r.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                    }`}>
                    <span>{r.icon}</span><span>{r.label}</span>
                  </button>
                ))}
              </div>

              {/* Hint */}
              {activeRole.hint && (
                <div className={`flex items-start gap-2 border rounded-2xl px-4 py-3 mb-5 text-sm ${
                  role === 'teacher' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}>
                  <span className="text-lg leading-none mt-0.5">ℹ️</span>
                  <span>{activeRole.hint}</span>
                </div>
              )}

              {/* Admin not created warning */}
              {role === 'admin' && !adminCreated && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-5 text-sm text-amber-700">
                  <span className="text-lg leading-none">⚠️</span>
                  <span>Admin account not set up yet. <button onClick={() => setMode('create')} className="font-bold underline">Create it first →</button></span>
                </div>
              )}

              <form onSubmit={handleLogin} autoComplete="off" className="space-y-5">
                <input type="text"     style={{ display: 'none' }} name="prevent_af"  readOnly />
                <input type="password" style={{ display: 'none' }} name="prevent_paf" readOnly />

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{activeRole.inputLabel}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg select-none">{activeRole.inputIcon}</span>
                    <input
                      key={`id-${role}`}
                      type={activeRole.inputType}
                      value={identifier}
                      onChange={e => { setIdentifier(e.target.value); setLoginError('') }}
                      required autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false"
                      name={`vsit_id_${role}`}
                      className="w-full border-2 border-gray-200 rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-indigo-500 bg-white transition-colors"
                      placeholder={activeRole.inputPlaceholder}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg select-none">🔒</span>
                    <input
                      key={`pw-${role}`}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setLoginError('') }}
                      required autoComplete="new-password" name={`vsit_pw_${role}`}
                      className="w-full border-2 border-gray-200 rounded-2xl pl-11 pr-12 py-3.5 text-sm focus:outline-none focus:border-indigo-500 bg-white transition-colors"
                      placeholder="Enter your password"
                    />
                    <button type="button" onClick={() => setShowPassword(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-center gap-3 bg-red-50 border-2 border-red-100 text-red-600 rounded-2xl px-4 py-3 text-sm">
                    <span>⚠️</span><span>{loginError}</span>
                  </div>
                )}

                <button type="submit" disabled={loginLoading}
                  className={`w-full bg-gradient-to-r ${activeRole.color} text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100`}>
                  {loginLoading
                    ? <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                        </svg>
                        Signing you in...
                      </span>
                    : `Sign in as ${activeRole.label} →`
                  }
                </button>
              </form>

              {/* Create Admin link — only shows if admin not yet created */}
              {!adminCreated && role === 'admin' && (
                <div className="mt-6 p-4 bg-violet-50 border border-violet-200 rounded-2xl text-center">
                  <p className="text-sm text-gray-600 mb-2">First time here?</p>
                  <button onClick={() => { setMode('create'); setCreateError('') }}
                    className="bg-gradient-to-r from-violet-600 to-purple-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:shadow-md transition-all">
                    🔐 Create Admin Account
                  </button>
                </div>
              )}


            </>
          )}
        </div>
      </div>
    </div>
  )
}
