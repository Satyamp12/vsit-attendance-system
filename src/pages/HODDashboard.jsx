import React, { useState } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

const emptyStudentForm = { name: '', rollNo: '', class: '', section: '', department: '', assignedTeacherId: '', email: '', phone: '', parentName: '', parentPhone: '' }
const emptyTeacherForm = { name: '', teacherId: '', department: '', subject: '', class: '', phone: '', email: '' }

export default function HODDashboard() {
  const {
    currentUser, students, teachers, attendance, classes, hods,
    addStudent, updateStudent, studentPasswords, adminSetStudentPassword,
    addTeacher, updateTeacher, teacherPasswords, adminSetTeacherPassword,
    lockStudent, unlockStudent,
    marks, addMark, deleteMark,
  } = useApp()

  const dept = currentUser?.department
  // HOD of this same department
  const deptHod = Object.values(hods).find(h => h.department === dept)

  // ── Tab state ─────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('teachers')
  const [search, setSearch]       = useState('')

  // Filter by department
  const deptTeachers = teachers.filter(t => t.department === dept)
  const deptStudents = students.filter(s => s.department === dept)

  const filteredTeachers = deptTeachers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.teacherId.toLowerCase().includes(search.toLowerCase()) ||
    (t.subject || '').toLowerCase().includes(search.toLowerCase())
  )
  const filteredStudents = deptStudents.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(search.toLowerCase()) ||
    (s.class || '').toLowerCase().includes(search.toLowerCase())
  )

  // Attendance %
  const getAttPct = (studentId) => {
    const records = attendance.filter(a => a.studentId === studentId)
    if (!records.length) return null
    const present = records.filter(a => a.status === 'Present').length
    return Math.round((present / records.length) * 100)
  }
  const pctColor = (pct) => pct === null ? 'text-gray-400' : pct >= 75 ? 'text-green-600' : pct >= 60 ? 'text-yellow-600' : 'text-red-600'

  // ── Add Student modal ─────────────────────────────────────────────────────
  const [showStudentModal, setShowStudentModal] = useState(false)
  const [studentForm, setStudentForm]           = useState({ ...emptyStudentForm, department: dept })
  const [studentInitPw, setStudentInitPw]       = useState('')
  const [showStudentPw, setShowStudentPw]       = useState(false)
  const [studentError, setStudentError]         = useState('')
  const [editStudentId, setEditStudentId]       = useState(null)

  const openAddStudent = () => {
    setStudentForm({ ...emptyStudentForm, department: dept })
    setStudentInitPw(''); setShowStudentPw(false); setStudentError(''); setEditStudentId(null)
    setShowStudentModal(true)
  }
  const openEditStudent = (s) => {
    setStudentForm({ ...s }); setStudentInitPw(''); setShowStudentPw(false); setStudentError(''); setEditStudentId(s.id)
    setShowStudentModal(true)
  }
  const handleStudentSubmit = (e) => {
    e.preventDefault(); setStudentError('')
    if (!editStudentId && !studentInitPw.trim()) { setStudentError('Initial password is required.'); return }
    if (editStudentId) updateStudent(editStudentId, studentForm)
    else addStudent({ ...studentForm, department: dept }, studentInitPw.trim())
    setShowStudentModal(false)
  }

  // ── Add Teacher modal ─────────────────────────────────────────────────────
  const [showTeacherModal, setShowTeacherModal] = useState(false)
  const [teacherForm, setTeacherForm]           = useState({ ...emptyTeacherForm, department: dept })
  const [teacherInitPw, setTeacherInitPw]       = useState('')
  const [showTeacherPw, setShowTeacherPw]       = useState(false)
  const [teacherError, setTeacherError]         = useState('')
  const [editTeacherId, setEditTeacherId]       = useState(null)

  const openAddTeacher = () => {
    setTeacherForm({ ...emptyTeacherForm, department: dept })
    setTeacherInitPw(''); setShowTeacherPw(false); setTeacherError(''); setEditTeacherId(null)
    setShowTeacherModal(true)
  }
  const openEditTeacher = (t) => {
    setTeacherForm({ ...t }); setTeacherInitPw(''); setShowTeacherPw(false); setTeacherError(''); setEditTeacherId(t.id)
    setShowTeacherModal(true)
  }
  const handleTeacherSubmit = (e) => {
    e.preventDefault(); setTeacherError('')
    if (!editTeacherId && !teacherInitPw.trim()) { setTeacherError('Initial password is required.'); return }
    if (editTeacherId) updateTeacher(editTeacherId, teacherForm)
    else addTeacher({ ...teacherForm, department: dept }, teacherInitPw.trim())
    setShowTeacherModal(false)
  }

  // ── Assign Teacher to Student modal ──────────────────────────────────────
  const [assignModal, setAssignModal] = useState(null) // student object
  const [assignTeacherId, setAssignTeacherId] = useState('')
  const [assignSection, setAssignSection]     = useState('')

  const openAssign = (s) => {
    setAssignModal(s); setAssignTeacherId(s.assignedTeacherId || ''); setAssignSection(s.section || '')
  }
  const handleAssign = (e) => {
    e.preventDefault()
    updateStudent(assignModal.id, { assignedTeacherId: assignTeacherId, section: assignSection })
    setAssignModal(null)
  }

  // ── Marks modal ───────────────────────────────────────────────────────────
  const [marksModal, setMarksModal]   = useState(null) // student object
  const [markForm, setMarkForm]       = useState({ subject: '', examType: 'Internal', marks: '', maxMarks: '100' })
  const [markError, setMarkError]     = useState('')

  const openMarks = (s) => { setMarksModal(s); setMarkForm({ subject: '', examType: 'Internal', marks: '', maxMarks: '100' }); setMarkError('') }

  const handleAddMark = (e) => {
    e.preventDefault(); setMarkError('')
    if (!markForm.subject.trim()) { setMarkError('Subject is required.'); return }
    if (markForm.marks === '' || isNaN(markForm.marks)) { setMarkError('Enter valid marks.'); return }
    if (Number(markForm.marks) > Number(markForm.maxMarks)) { setMarkError('Marks cannot exceed max marks.'); return }
    addMark({ studentId: marksModal.id, rollNo: marksModal.rollNo, studentName: marksModal.name, subject: markForm.subject, examType: markForm.examType, marks: Number(markForm.marks), maxMarks: Number(markForm.maxMarks), date: new Date().toISOString().split('T')[0], addedBy: currentUser.hodId })
    setMarkForm({ subject: '', examType: 'Internal', marks: '', maxMarks: '100' })
  }

  // ── Attendance detail modal ───────────────────────────────────────────────
  const [attModal, setAttModal] = useState(null) // student object

  // ── HOD password set for teacher ─────────────────────────────────────────
  const [tPwModal, setTPwModal]   = useState(null)
  const [tNewPw, setTNewPw]       = useState('')
  const [tPwError, setTPwError]   = useState('')
  const [tPwSuccess, setTPwSuccess] = useState(false)

  const handleSetTeacherPw = (e) => {
    e.preventDefault(); setTPwError('')
    if (!tNewPw || tNewPw.length < 4) { setTPwError('Min 4 characters.'); return }
    adminSetTeacherPassword(tPwModal.teacherId, tNewPw)
    setTPwSuccess(true)
    setTimeout(() => { setTPwModal(null); setTNewPw(''); setTPwError(''); setTPwSuccess(false) }, 1500)
  }

  // ── HOD password set for student ─────────────────────────────────────────
  const [sPwModal, setSPwModal]   = useState(null)
  const [sNewPw, setSNewPw]       = useState('')
  const [sPwError, setSPwError]   = useState('')
  const [sPwSuccess, setSPwSuccess] = useState(false)

  const handleSetStudentPw = (e) => {
    e.preventDefault(); setSPwError('')
    if (!sNewPw || sNewPw.length < 4) { setSPwError('Min 4 characters.'); return }
    adminSetStudentPassword(sPwModal.rollNo, sNewPw)
    setSPwSuccess(true)
    setTimeout(() => { setSPwModal(null); setSNewPw(''); setSPwError(''); setSPwSuccess(false) }, 1500)
  }

  return (
    <div className="space-y-6">

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white bg-opacity-20 flex items-center justify-center text-3xl font-black">
            {currentUser?.name?.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold">Welcome, {currentUser?.name}</h2>
            <p className="text-white text-opacity-80 text-sm mt-0.5">Head of Department</p>
            <span className="inline-block mt-2 bg-white bg-opacity-20 text-white text-xs px-3 py-1 rounded-full font-semibold">
              🎓 {dept}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Dept. Teachers', value: deptTeachers.length, icon: '👨‍🏫', color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Dept. Students', value: deptStudents.length, icon: '👨‍🎓', color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Locked Students', value: deptStudents.filter(s => s.locked).length, icon: '🔒', color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Total Marks Added', value: marks.filter(m => deptStudents.some(s => s.id === m.studentId)).length, icon: '📝', color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map(card => (
          <div key={card.label} className={`${card.bg} rounded-2xl p-5`}>
            <div className="text-3xl mb-1">{card.icon}</div>
            <div className={`text-2xl font-black ${card.color}`}>{card.value}</div>
            <div className="text-xs text-gray-500 mt-0.5 font-medium">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-gray-100">
          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl flex-wrap">
            {[
              { key: 'teachers', label: '👨‍🏫 Teachers', count: deptTeachers.length },
              { key: 'students', label: '👨‍🎓 Students', count: deptStudents.length },
            ].map(tab => (
              <button key={tab.key} onClick={() => { setActiveTab(tab.key); setSearch('') }}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === tab.key ? 'bg-white shadow text-orange-700' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {tab.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-orange-100 text-orange-700' : 'bg-gray-200 text-gray-500'}`}>{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-orange-400 w-44" />
            {activeTab === 'teachers'
              ? <button onClick={openAddTeacher}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap">
                  ➕ Add Teacher
                </button>
              : <button onClick={openAddStudent}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap">
                  ➕ Add Student
                </button>
            }
          </div>
        </div>

        {/* ── Teachers Table ── */}
        {activeTab === 'teachers' && (
          filteredTeachers.length === 0
            ? <div className="text-center py-12 text-gray-400"><div className="text-4xl mb-2">👨‍🏫</div><p>{deptTeachers.length === 0 ? 'No teachers yet. Click "Add Teacher".' : 'No results.'}</p></div>
            : <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                    {['#','Teacher ID','Name','Subject','Class','Phone','Email','Password','Actions'].map(h =>
                      <th key={h} className="px-4 py-3 text-left">{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredTeachers.map((t, i) => (
                      <tr key={t.id} className="hover:bg-orange-50 transition-colors">
                        <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                        <td className="px-4 py-3"><span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg text-xs">{t.teacherId}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-sm">{t.name.charAt(0)}</div>
                            <span className="font-semibold text-gray-800">{t.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{t.subject || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{t.class || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{t.phone || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{t.email || '—'}</td>
                        <td className="px-4 py-3">
                          {teacherPasswords[t.teacherId]
                            ? <span className="text-green-600 text-xs bg-green-50 px-2 py-1 rounded-lg font-medium">Set ✓</span>
                            : <span className="text-red-500 text-xs bg-red-50 px-2 py-1 rounded-lg">Not set</span>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5 flex-wrap">
                            <button onClick={() => openEditTeacher(t)} className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg font-medium">✏️ Edit</button>
                            <button onClick={() => { setTPwModal(t); setTNewPw(''); setTPwError(''); setTPwSuccess(false) }} className="text-xs bg-orange-50 text-orange-700 hover:bg-orange-100 px-2.5 py-1.5 rounded-lg font-medium">🔑 Pw</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
        )}

        {/* ── Students Table ── */}
        {activeTab === 'students' && (
          filteredStudents.length === 0
            ? <div className="text-center py-12 text-gray-400"><div className="text-4xl mb-2">👨‍🎓</div><p>{deptStudents.length === 0 ? 'No students yet. Click "Add Student".' : 'No results.'}</p></div>
            : <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                    {['#','Roll No','Name','Class','Section','Teacher','Status','Attendance','Actions'].map(h =>
                      <th key={h} className="px-4 py-3 text-left">{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredStudents.map((s, i) => {
                      const pct = getAttPct(s.id)
                      const assignedT = teachers.find(t => t.teacherId === s.assignedTeacherId)
                      return (
                        <tr key={s.id} className={`transition-colors ${s.locked ? 'bg-red-50' : 'hover:bg-orange-50'}`}>
                          <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                          <td className="px-4 py-3"><span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg text-xs">{s.rollNo}</span></td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-700 text-sm">{s.name.charAt(0)}</div>
                              <span className="font-semibold text-gray-800">{s.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-600">{s.class || '—'}</td>
                          <td className="px-4 py-3 text-gray-600">{s.section || '—'}</td>
                          <td className="px-4 py-3 text-gray-600 text-xs">{assignedT ? assignedT.name : '—'}</td>
                          <td className="px-4 py-3">
                            {s.locked
                              ? <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-semibold">🔒 Locked</span>
                              : <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">✅ Active</span>}
                          </td>
                          <td className="px-4 py-3">
                            {pct === null
                              ? <span className="text-gray-400 text-xs">No data</span>
                              : <span className={`font-bold text-sm ${pctColor(pct)}`}>{pct}%</span>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1 flex-wrap">
                              <button onClick={() => openEditStudent(s)} className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2 py-1.5 rounded-lg font-medium">✏️</button>
                              <button onClick={() => openAssign(s)} className="text-xs bg-purple-50 text-purple-700 hover:bg-purple-100 px-2 py-1.5 rounded-lg font-medium">📌 Assign</button>
                              <button onClick={() => s.locked ? unlockStudent(s.id) : lockStudent(s.id)}
                                className={`text-xs px-2 py-1.5 rounded-lg font-medium ${s.locked ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-700 hover:bg-red-100'}`}>
                                {s.locked ? '🔓' : '🔒'}
                              </button>
                              <button onClick={() => openMarks(s)} className="text-xs bg-yellow-50 text-yellow-700 hover:bg-yellow-100 px-2 py-1.5 rounded-lg font-medium">📝 Marks</button>
                              <button onClick={() => setAttModal(s)} className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-2 py-1.5 rounded-lg font-medium">📊 Att</button>
                              <button onClick={() => { setSPwModal(s); setSNewPw(''); setSPwError(''); setSPwSuccess(false) }} className="text-xs bg-orange-50 text-orange-700 hover:bg-orange-100 px-2 py-1.5 rounded-lg font-medium">🔑</button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
        )}
      </div>

      {/* ══ ADD STUDENT MODAL ══ */}
      {showStudentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">{editStudentId ? '✏️ Edit Student' : '➕ Add Student'}</h3>
              <button onClick={() => setShowStudentModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <form onSubmit={handleStudentSubmit} autoComplete="off" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name *</label>
                  <input required type="text" value={studentForm.name} onChange={e => setStudentForm({...studentForm, name: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Student name" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Roll No *</label>
                  <input required type="text" value={studentForm.rollNo} onChange={e => setStudentForm({...studentForm, rollNo: e.target.value})}
                    readOnly={!!editStudentId} autoComplete="off"
                    className={`w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 ${editStudentId ? 'bg-gray-50 text-gray-400' : ''}`}
                    placeholder="S001" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Class *</label>
                  <select required value={studentForm.class} onChange={e => setStudentForm({...studentForm, class: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white">
                    <option value="">Select Class</option>
                    {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Section</label>
                  <input type="text" value={studentForm.section} onChange={e => setStudentForm({...studentForm, section: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="A / B / C" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Assign Teacher</label>
                  <select value={studentForm.assignedTeacherId} onChange={e => setStudentForm({...studentForm, assignedTeacherId: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white">
                    <option value="">— None —</option>
                    {/* HOD of this department */}
                    {deptHod && (
                      <option value={deptHod.hodId}>🎓 {deptHod.name} — HOD ({deptHod.hodId})</option>
                    )}
                    {/* Teachers of this department */}
                    {deptTeachers.map(t => <option key={t.id} value={t.teacherId}>👨‍🏫 {t.name} ({t.teacherId})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Phone</label>
                  <input type="text" value={studentForm.phone} onChange={e => setStudentForm({...studentForm, phone: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="9876543210" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Parent Name</label>
                  <input type="text" value={studentForm.parentName} onChange={e => setStudentForm({...studentForm, parentName: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Parent name" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Parent Phone</label>
                  <input type="text" value={studentForm.parentPhone} onChange={e => setStudentForm({...studentForm, parentPhone: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" placeholder="Parent phone" />
                </div>
              </div>

              {!editStudentId && (
                <div className="border-t border-dashed border-gray-200 pt-3">
                  <label className="block text-xs font-semibold text-orange-600 mb-1">🔑 Initial Password *</label>
                  <div className="relative">
                    <input type={showStudentPw ? 'text' : 'password'} value={studentInitPw}
                      onChange={e => { setStudentInitPw(e.target.value); setStudentError('') }}
                      autoComplete="new-password"
                      className="w-full border-2 border-orange-200 rounded-xl px-3 py-2.5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      placeholder="Set initial login password" />
                    <button type="button" onClick={() => setShowStudentPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showStudentPw ? '🙈' : '👁️'}</button>
                  </div>
                </div>
              )}

              {studentError && <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {studentError}</div>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowStudentModal(false)} className="flex-1 border-2 border-gray-200 text-gray-600 py-2.5 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit" className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-emerald-700">
                  {editStudentId ? '💾 Save' : '➕ Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ ADD TEACHER MODAL ══ */}
      {showTeacherModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">{editTeacherId ? '✏️ Edit Teacher' : '➕ Add Teacher'}</h3>
              <button onClick={() => setShowTeacherModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <form onSubmit={handleTeacherSubmit} autoComplete="off" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name *</label>
                  <input required type="text" value={teacherForm.name} onChange={e => setTeacherForm({...teacherForm, name: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="Teacher name" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Teacher ID *</label>
                  <input required type="text" value={teacherForm.teacherId}
                    onChange={e => setTeacherForm({...teacherForm, teacherId: e.target.value.toUpperCase()})}
                    readOnly={!!editTeacherId} autoComplete="off"
                    className={`w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${editTeacherId ? 'bg-gray-50 text-gray-400' : ''}`}
                    placeholder="TCH001" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Subject</label>
                  <input type="text" value={teacherForm.subject} onChange={e => setTeacherForm({...teacherForm, subject: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="e.g. Mathematics" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Assigned Class</label>
                  <select value={teacherForm.class} onChange={e => setTeacherForm({...teacherForm, class: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white">
                    <option value="">— None —</option>
                    {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Phone</label>
                  <input type="text" value={teacherForm.phone} onChange={e => setTeacherForm({...teacherForm, phone: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="9876543210" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
                  <input type="email" value={teacherForm.email} onChange={e => setTeacherForm({...teacherForm, email: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" placeholder="teacher@vsit.com" />
                </div>
              </div>

              {!editTeacherId && (
                <div className="border-t border-dashed border-gray-200 pt-3">
                  <label className="block text-xs font-semibold text-orange-600 mb-1">🔑 Initial Password *</label>
                  <div className="relative">
                    <input type={showTeacherPw ? 'text' : 'password'} value={teacherInitPw}
                      onChange={e => { setTeacherInitPw(e.target.value); setTeacherError('') }}
                      autoComplete="new-password"
                      className="w-full border-2 border-orange-200 rounded-xl px-3 py-2.5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      placeholder="Set initial login password" />
                    <button type="button" onClick={() => setShowTeacherPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showTeacherPw ? '🙈' : '👁️'}</button>
                  </div>
                </div>
              )}

              {teacherError && <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {teacherError}</div>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowTeacherModal(false)} className="flex-1 border-2 border-gray-200 text-gray-600 py-2.5 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-700">
                  {editTeacherId ? '💾 Save' : '➕ Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ ASSIGN TEACHER / SECTION MODAL ══ */}
      {assignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">📌 Assign Teacher & Section</h3>
              <button onClick={() => setAssignModal(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Student: <span className="font-bold text-gray-800">{assignModal.name}</span> ({assignModal.rollNo})</p>
            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Section</label>
                <input type="text" value={assignSection} onChange={e => setAssignSection(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                  placeholder="e.g. A, B, C" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Assign Teacher</label>
                <select value={assignTeacherId} onChange={e => setAssignTeacherId(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white">
                  <option value="">— None —</option>
                  {/* HOD of this department */}
                  {deptHod && (
                    <option value={deptHod.hodId}>🎓 {deptHod.name} — HOD ({deptHod.hodId})</option>
                  )}
                  {/* Teachers of this department */}
                  {deptTeachers.map(t => <option key={t.id} value={t.teacherId}>👨‍🏫 {t.name} ({t.teacherId}) — {t.subject || 'No subject'}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setAssignModal(null)} className="flex-1 border-2 border-gray-200 text-gray-600 py-2.5 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit" className="flex-1 bg-purple-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-purple-700">💾 Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ MARKS MODAL ══ */}
      {marksModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">📝 Marks — {marksModal.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">Roll No: {marksModal.rollNo}</p>
              </div>
              <button onClick={() => setMarksModal(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>

            {/* Add mark form */}
            <form onSubmit={handleAddMark} autoComplete="off" className="bg-gray-50 rounded-2xl p-4 mb-4 space-y-3">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Add New Mark</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Subject *</label>
                  <input type="text" value={markForm.subject} onChange={e => setMarkForm({...markForm, subject: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" placeholder="e.g. Mathematics" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Exam Type</label>
                  <select value={markForm.examType} onChange={e => setMarkForm({...markForm, examType: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white">
                    {['Internal','Midterm','Final','Practical','Assignment'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Marks Obtained *</label>
                  <input type="number" min="0" value={markForm.marks} onChange={e => setMarkForm({...markForm, marks: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" placeholder="e.g. 85" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Max Marks</label>
                  <input type="number" min="1" value={markForm.maxMarks} onChange={e => setMarkForm({...markForm, maxMarks: e.target.value})} autoComplete="off"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" placeholder="100" />
                </div>
              </div>
              {markError && <p className="text-red-500 text-xs">⚠️ {markError}</p>}
              <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-xl font-semibold text-sm transition-colors">➕ Add Mark</button>
            </form>

            {/* Marks list */}
            {marks.filter(m => m.studentId === marksModal.id).length === 0
              ? <p className="text-center text-gray-400 py-4 text-sm">No marks added yet.</p>
              : <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">All Marks</p>
                  {marks.filter(m => m.studentId === marksModal.id).map(m => (
                    <div key={m.id} className="flex items-center justify-between bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm">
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
          </div>
        </div>
      )}

      {/* ══ ATTENDANCE DETAIL MODAL ══ */}
      {attModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">📊 Attendance — {attModal.name}</h3>
                <p className="text-xs text-gray-500">Roll No: {attModal.rollNo}</p>
              </div>
              <button onClick={() => setAttModal(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>

            {(() => {
              const records = attendance.filter(a => a.studentId === attModal.id)
              if (!records.length) return <p className="text-center text-gray-400 py-8">No attendance records found.</p>
              const present = records.filter(a => a.status === 'Present').length
              const pct = Math.round((present / records.length) * 100)
              return (
                <>
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    {[['Total', records.length, 'text-gray-700', 'bg-gray-50'],
                      ['Present', present, 'text-green-700', 'bg-green-50'],
                      ['Absent', records.length - present, 'text-red-700', 'bg-red-50']
                    ].map(([l, v, c, bg]) => (
                      <div key={l} className={`${bg} rounded-xl p-3 text-center`}>
                        <p className={`text-2xl font-black ${c}`}>{v}</p>
                        <p className="text-xs text-gray-500">{l}</p>
                      </div>
                    ))}
                  </div>
                  <div className={`text-center text-3xl font-black mb-5 ${pct >= 75 ? 'text-green-600' : pct >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {pct}% Attendance
                  </div>
                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {records.sort((a, b) => b.date.localeCompare(a.date)).map(r => (
                      <div key={r.id} className="flex justify-between items-center px-4 py-2 rounded-xl border border-gray-100 text-sm">
                        <span className="text-gray-600">{r.date}</span>
                        <span className="text-gray-500 text-xs">{r.subject || '—'}</span>
                        <span className={`font-semibold text-xs px-2 py-1 rounded-full ${r.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{r.status}</span>
                      </div>
                    ))}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* ══ TEACHER PASSWORD MODAL ══ */}
      {tPwModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">🔑 Set Teacher Password</h3>
              <button onClick={() => setTPwModal(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">{tPwModal.name} — <span className="font-mono font-bold text-blue-700">{tPwModal.teacherId}</span></p>
            {tPwSuccess
              ? <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm text-center font-semibold">✅ Password updated!</div>
              : <form onSubmit={handleSetTeacherPw} autoComplete="off" className="space-y-3">
                  <input type="password" value={tNewPw} onChange={e => { setTNewPw(e.target.value); setTPwError('') }} autoComplete="new-password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="New password (min 4 chars)" />
                  {tPwError && <p className="text-red-500 text-xs">⚠️ {tPwError}</p>}
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setTPwModal(null)} className="flex-1 border-2 border-gray-200 text-gray-600 py-2.5 rounded-xl font-semibold text-sm">Cancel</button>
                    <button type="submit" className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-700">Set Password</button>
                  </div>
                </form>
            }
          </div>
        </div>
      )}

      {/* ══ STUDENT PASSWORD MODAL ══ */}
      {sPwModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">🔑 Set Student Password</h3>
              <button onClick={() => setSPwModal(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">{sPwModal.name} — <span className="font-mono font-bold text-emerald-700">{sPwModal.rollNo}</span></p>
            {sPwSuccess
              ? <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm text-center font-semibold">✅ Password updated!</div>
              : <form onSubmit={handleSetStudentPw} autoComplete="off" className="space-y-3">
                  <input type="password" value={sNewPw} onChange={e => { setSNewPw(e.target.value); setSPwError('') }} autoComplete="new-password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    placeholder="New password (min 4 chars)" />
                  {sPwError && <p className="text-red-500 text-xs">⚠️ {sPwError}</p>}
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setSPwModal(null)} className="flex-1 border-2 border-gray-200 text-gray-600 py-2.5 rounded-xl font-semibold text-sm">Cancel</button>
                    <button type="submit" className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-emerald-700">Set Password</button>
                  </div>
                </form>
            }
          </div>
        </div>
      )}
    </div>
  )
}
