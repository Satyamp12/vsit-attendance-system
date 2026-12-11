import React, { createContext, useContext, useState } from 'react'

const AppContext = createContext()

const today = new Date().toISOString().split('T')[0]

// ── Secret college verification code — never exposed in UI ───────────────────
const COLLEGE_SECRET = 'VSIT161'

// ── Admin starts as "not created yet" ────────────────────────────────────────
// adminCreated = false  →  Login page shows "Create Admin" option
// adminCreated = true   →  Create option permanently gone
const initialAdminState = {
  created:  false,
  name:     '',
  email:    '',
  password: '',
}

// ── Department list (can be extended) ───────────────────────────────────────
export const DEPARTMENTS = [
  'Computer Science & Engineering (CSE)',
  'Electronics & Communication Engineering (ECE)',
  'Mechanical Engineering (ME)',
  'Civil Engineering (CE)',
  'Electrical Engineering (EE)',
  'Information Technology (IT)',
  'Chemical Engineering (CHE)',
  'Biotechnology (BT)',
  'Other',
]

// ── Empty initial data ────────────────────────────────────────────────────────
const initialStudents  = []
const initialTeachers  = []
const initialClasses   = [
  { id: 1, name: 'CSE-A', section: 'A', grade: '1st Year', teacherId: null, totalStudents: 0 },
  { id: 2, name: 'CSE-B', section: 'B', grade: '1st Year', teacherId: null, totalStudents: 0 },
  { id: 3, name: 'ECE-A', section: 'A', grade: '2nd Year', teacherId: null, totalStudents: 0 },
]
const initialSubjects       = []
const initialAttendance     = []
const initialLeaves         = []
const initialNotifications  = [
  { id: 1, title: 'Welcome!', message: 'Welcome to Virendra Swaroop Institute of Technology Attendance System.', type: 'info', date: today, read: false },
]
const initialTeacherPasswords = {}
const initialStudentPasswords = {}
const initialHods = {}
const initialHodPasswords = {}
const initialMarks = []   // [{ id, studentId, rollNo, subject, examType, marks, maxMarks, date, addedBy }]

// ─────────────────────────────────────────────────────────────────────────────
export function AppProvider({ children }) {
  const [adminState, setAdminState]                 = useState(initialAdminState)
  const [currentUser, setCurrentUser]               = useState(null)
  const [students, setStudents]                     = useState(initialStudents)
  const [studentPasswords, setStudentPasswords]     = useState(initialStudentPasswords)
  const [teachers, setTeachers]                     = useState(initialTeachers)
  const [teacherPasswords, setTeacherPasswords]     = useState(initialTeacherPasswords)
  const [hods, setHods]                             = useState(initialHods)
  const [hodPasswords, setHodPasswords]             = useState(initialHodPasswords)
  const [marks, setMarks]                           = useState(initialMarks)
  const [classes, setClasses]                       = useState(initialClasses)
  const [subjects, setSubjects]                     = useState(initialSubjects)
  const [attendance, setAttendance]                 = useState(initialAttendance)
  const [leaves, setLeaves]                         = useState(initialLeaves)
  const [notifications, setNotifications]           = useState(initialNotifications)

  // ── CREATE ADMIN (first time only) ───────────────────────────────────────
  // collegeId is verified but NEVER stored or returned anywhere
  const createAdmin = (collegeId, name, email, password) => {
    if (adminState.created) {
      return { success: false, msg: 'Admin account already exists.' }
    }
    if (collegeId !== COLLEGE_SECRET) {
      return { success: false, msg: 'Invalid College ID. Please contact your institution.' }
    }
    if (!name.trim() || !email.trim() || !password.trim()) {
      return { success: false, msg: 'All fields are required.' }
    }
    if (password.length < 4) {
      return { success: false, msg: 'Password must be at least 4 characters.' }
    }
    setAdminState({ created: true, name: name.trim(), email: email.trim(), password })
    return { success: true }
  }

  // ── LOGIN ─────────────────────────────────────────────────────────────────
  const login = (identifier, password, role) => {
    if (role === 'admin') {
      if (!adminState.created) {
        return { success: false, msg: 'Admin account not set up yet. Please create it first.' }
      }
      if (identifier === adminState.email && password === adminState.password) {
        setCurrentUser({ id: 0, name: adminState.name, role: 'admin', email: identifier })
        return { success: true }
      }
      return { success: false, msg: 'Invalid admin credentials.' }
    }

    if (role === 'teacher') {
      const teacher = teachers.find(t => t.teacherId.toLowerCase() === identifier.toLowerCase())
      if (!teacher) return { success: false, msg: 'Teacher ID not found. Contact admin.' }
      const correctPw = teacherPasswords[teacher.teacherId]
      if (!correctPw)  return { success: false, msg: 'Password not set. Contact admin.' }
      if (password !== correctPw) return { success: false, msg: 'Incorrect password.' }
      setCurrentUser({ ...teacher, role: 'teacher' })
      return { success: true }
    }

    if (role === 'student') {
      const student = students.find(s => s.rollNo.toLowerCase() === identifier.toLowerCase())
      if (!student) return { success: false, msg: 'Roll number not found. Contact admin.' }
      if (student.locked) return { success: false, msg: 'Your account is locked. Contact your HOD or admin.' }
      const correctPw = studentPasswords[student.rollNo]
      if (!correctPw)  return { success: false, msg: 'Password not set. Contact admin.' }
      if (password !== correctPw) return { success: false, msg: 'Incorrect password.' }
      setCurrentUser({ ...student, role: 'student' })
      return { success: true }
    }

    if (role === 'hod') {
      const hod = hods[identifier.toUpperCase()]
      if (!hod) return { success: false, msg: 'HOD ID not found. Contact admin.' }
      const correctPw = hodPasswords[hod.hodId]
      if (!correctPw)  return { success: false, msg: 'Password not set. Contact admin.' }
      if (password !== correctPw) return { success: false, msg: 'Incorrect password.' }
      setCurrentUser({ ...hod, role: 'hod' })
      return { success: true }
    }

    return { success: false, msg: 'Invalid credentials.' }
  }

  const logout = () => setCurrentUser(null)

  // ── ADMIN CREDENTIALS UPDATE (from Profile page) ─────────────────────────
  const updateAdminCredentials = (currentPassword, updates) => {
    if (currentPassword !== adminState.password) {
      return { success: false, msg: 'Current password is incorrect.' }
    }
    const updated = {
      created:  true,
      name:     updates.newName     || adminState.name,
      email:    updates.newEmail    || adminState.email,
      password: updates.newPassword || adminState.password,
    }
    setAdminState(updated)
    setCurrentUser(prev => prev ? { ...prev, name: updated.name, email: updated.email } : prev)
    return { success: true }
  }

  // ── TEACHER PASSWORD MANAGEMENT ──────────────────────────────────────────
  const adminSetTeacherPassword = (teacherId, newPassword) => {
    setTeacherPasswords(prev => ({ ...prev, [teacherId]: newPassword }))
  }
  const teacherResetPassword = (teacherId, currentPassword, newPassword) => {
    const existing = teacherPasswords[teacherId]
    if (!existing || existing !== currentPassword) {
      return { success: false, msg: 'Current password is incorrect.' }
    }
    setTeacherPasswords(prev => ({ ...prev, [teacherId]: newPassword }))
    return { success: true }
  }

  // ── STUDENT PASSWORD MANAGEMENT ──────────────────────────────────────────
  const adminSetStudentPassword = (rollNo, newPassword) => {
    setStudentPasswords(prev => ({ ...prev, [rollNo]: newPassword }))
  }
  const studentResetPassword = (rollNo, currentPassword, newPassword) => {
    const existing = studentPasswords[rollNo]
    if (!existing || existing !== currentPassword) {
      return { success: false, msg: 'Current password is incorrect.' }
    }
    setStudentPasswords(prev => ({ ...prev, [rollNo]: newPassword }))
    setCurrentUser(prev => prev ? { ...prev } : prev)
    return { success: true }
  }

  // ── TEACHERS ─────────────────────────────────────────────────────────────
  const addTeacher = (teacher, initialPassword) => {
    setTeachers(prev => [...prev, { ...teacher, id: Date.now() }])
    if (initialPassword) {
      setTeacherPasswords(prev => ({ ...prev, [teacher.teacherId]: initialPassword }))
    }
  }
  const updateTeacher = (id, data) => setTeachers(prev => prev.map(t => t.id === id ? { ...t, ...data } : t))
  const deleteTeacher = (id) => {
    const teacher = teachers.find(t => t.id === id)
    setTeachers(prev => prev.filter(t => t.id !== id))
    if (teacher) {
      setTeacherPasswords(prev => { const u = { ...prev }; delete u[teacher.teacherId]; return u })
    }
  }

  // ── STUDENTS ─────────────────────────────────────────────────────────────
  const addStudent = (student, initialPassword) => {
    setStudents(prev => [...prev, { ...student, id: Date.now() }])
    if (initialPassword) {
      setStudentPasswords(prev => ({ ...prev, [student.rollNo]: initialPassword }))
    }
  }
  const updateStudent = (id, data) => setStudents(prev => prev.map(s => s.id === id ? { ...s, ...data } : s))
  const deleteStudent = (id) => {
    const student = students.find(s => s.id === id)
    setStudents(prev => prev.filter(s => s.id !== id))
    if (student) {
      setStudentPasswords(prev => { const u = { ...prev }; delete u[student.rollNo]; return u })
    }
  }

  // ── HOD MANAGEMENT (admin only) ─────────────────────────────────────────
  const addHod = (hod, initialPassword) => {
    const id = hod.hodId.toUpperCase()
    setHods(prev => ({ ...prev, [id]: { ...hod, hodId: id } }))
    if (initialPassword) {
      setHodPasswords(prev => ({ ...prev, [id]: initialPassword }))
    }
  }
  const updateHod = (hodId, data) => {
    setHods(prev => ({ ...prev, [hodId]: { ...prev[hodId], ...data } }))
  }
  const deleteHod = (hodId) => {
    setHods(prev => { const u = { ...prev }; delete u[hodId]; return u })
    setHodPasswords(prev => { const u = { ...prev }; delete u[hodId]; return u })
  }
  const adminSetHodPassword = (hodId, newPassword) => {
    setHodPasswords(prev => ({ ...prev, [hodId]: newPassword }))
  }
  const hodResetPassword = (hodId, currentPassword, newPassword) => {
    const existing = hodPasswords[hodId]
    if (!existing || existing !== currentPassword) {
      return { success: false, msg: 'Current password is incorrect.' }
    }
    setHodPasswords(prev => ({ ...prev, [hodId]: newPassword }))
    return { success: true }
  }

  // ── STUDENT LOCK / UNLOCK (HOD or admin) ────────────────────────────────
  const lockStudent   = (id) => setStudents(prev => prev.map(s => s.id === id ? { ...s, locked: true  } : s))
  const unlockStudent = (id) => setStudents(prev => prev.map(s => s.id === id ? { ...s, locked: false } : s))

  // ── MARKS ─────────────────────────────────────────────────────────────────
  const addMark    = (mark)       => setMarks(prev => [...prev, { ...mark, id: Date.now() }])
  const updateMark = (id, data)   => setMarks(prev => prev.map(m => m.id === id ? { ...m, ...data } : m))
  const deleteMark = (id)         => setMarks(prev => prev.filter(m => m.id !== id))
  const getStudentMarks = (studentId) => marks.filter(m => m.studentId === studentId)

  // ── CLASSES ──────────────────────────────────────────────────────────────
  const addClass    = (cls)      => setClasses(prev => [...prev, { ...cls, id: Date.now() }])
  const updateClass = (id, data) => setClasses(prev => prev.map(c => c.id === id ? { ...c, ...data } : c))
  const deleteClass = (id)       => setClasses(prev => prev.filter(c => c.id !== id))

  // ── SUBJECTS ─────────────────────────────────────────────────────────────
  const addSubject    = (s)      => setSubjects(prev => [...prev, { ...s, id: Date.now() }])
  const updateSubject = (id, d)  => setSubjects(prev => prev.map(s => s.id === id ? { ...s, ...d } : s))
  const deleteSubject = (id)     => setSubjects(prev => prev.filter(s => s.id !== id))

  // ── ATTENDANCE ───────────────────────────────────────────────────────────
  const markAttendance = (records) => {
    setAttendance(prev => {
      const filtered = prev.filter(a =>
        !records.some(r => r.studentId === a.studentId && r.date === a.date && r.subject === a.subject)
      )
      return [...filtered, ...records.map(r => ({ ...r, id: Date.now() + Math.random() }))]
    })
  }
  const getStudentAttendance = (studentId) => attendance.filter(a => a.studentId === studentId)
  const getAttendanceByDate  = (date)       => attendance.filter(a => a.date === date)
  const getAttendanceByClass = (className)  => {
    const ids = students.filter(s => s.class === className).map(s => s.id)
    return attendance.filter(a => ids.includes(a.studentId))
  }

  // ── LEAVES ───────────────────────────────────────────────────────────────
  const applyLeave        = (leave)       => setLeaves(prev => [...prev, { ...leave, id: Date.now(), status: 'Pending', appliedOn: today }])
  const updateLeaveStatus = (id, status)  => setLeaves(prev => prev.map(l => l.id === id ? { ...l, status } : l))

  // ── NOTIFICATIONS ────────────────────────────────────────────────────────
  const markNotificationRead = (id)    => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  const addNotification      = (notif) => setNotifications(prev => [{ ...notif, id: Date.now(), date: today, read: false }, ...prev])

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      // Admin setup
      adminCreated: adminState.created,
      createAdmin,
      // Admin profile (name + email only — password never exposed)
      adminProfile: { name: adminState.name, email: adminState.email, collegeId: COLLEGE_SECRET },
      updateAdminCredentials,
      // Teacher credentials
      teacherPasswords,
      adminSetTeacherPassword,
      teacherResetPassword,
      // Student credentials
      studentPasswords,
      adminSetStudentPassword,
      studentResetPassword,
      // HOD management
      hods, addHod, updateHod, deleteHod,
      hodPasswords, adminSetHodPassword, hodResetPassword,
      // Lock/Unlock students
      lockStudent, unlockStudent,
      // Marks
      marks, addMark, updateMark, deleteMark, getStudentMarks,
      // Data
      students,  addStudent,  updateStudent,  deleteStudent,
      teachers,  addTeacher,  updateTeacher,  deleteTeacher,
      classes,   addClass,    updateClass,    deleteClass,
      subjects,  addSubject,  updateSubject,  deleteSubject,
      attendance, markAttendance, getStudentAttendance, getAttendanceByDate, getAttendanceByClass,
      leaves, applyLeave, updateLeaveStatus,
      notifications, markNotificationRead, addNotification,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
