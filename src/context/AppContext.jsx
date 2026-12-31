import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  doc, setDoc, updateDoc, deleteDoc,
  collection, onSnapshot, addDoc
} from 'firebase/firestore'
import { db } from '../firebase'

const AppContext = createContext()

const today = new Date().toISOString().split('T')[0]
const COLLEGE_SECRET = 'VSIT161'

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

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser]           = useState(() => {
    // Restore user from localStorage - persists even after app close
    try {
      const saved = localStorage.getItem('vsit_user')
      return saved ? JSON.parse(saved) : null
    } catch { return null }
  })
  const [loading, setLoading]                   = useState(true)

  // ── All state ─────────────────────────────────────────────────────────────
  const [adminState, setAdminState]             = useState({ created: false, name: '', email: '', password: '' })
  const [students, setStudents]                 = useState([])
  const [studentPasswords, setStudentPasswords] = useState({})
  const [teachers, setTeachers]                 = useState([])
  const [teacherPasswords, setTeacherPasswords] = useState({})
  const [hods, setHods]                         = useState({})
  const [hodPasswords, setHodPasswords]         = useState({})
  const [classes, setClasses]                   = useState([])
  const [subjects, setSubjects]                 = useState([])
  const [attendance, setAttendance]             = useState([])
  const [leaves, setLeaves]                     = useState([])
  const [notifications, setNotifications]       = useState([])
  const [marks, setMarks]                       = useState([])
  const [fees, setFees]                         = useState([])
  const [feePayments, setFeePayments]           = useState([])
  const [notices, setNotices]                   = useState([])
  const [noticeReads, setNoticeReads]           = useState({})
  const [timetables, setTimetables]             = useState([])
  const [assignments, setAssignments]           = useState([])   // teacher uploads
  const [submissions, setSubmissions]           = useState([])   // student submits // [{ id, className, department, day, slots:[{time,subject,subjectCode,faculty,facultyCode,room,type}] }]
  // ── Load all data from Firestore on mount ─────────────────────────────────
  useEffect(() => {
    const unsubs = []
    let loadedCount = 0
    const totalLoaders = 1 // only admin is critical for login

    // Admin — most critical, set loading false only after this loads
    const adminRef = doc(db, 'config', 'admin')
    const u0 = onSnapshot(adminRef, snap => {
      if (snap.exists()) setAdminState(snap.data())
      else setAdminState({ created: false, name: '', email: '', password: '' })
      setLoading(false) // admin loaded — app can render
    }, () => setLoading(false)) // error fallback
    unsubs.push(u0)

    // Students
    const u1 = onSnapshot(collection(db, 'students'), snap => {
      setStudents(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u1)

    // Student Passwords
    const u2 = onSnapshot(collection(db, 'studentPasswords'), snap => {
      const obj = {}
      snap.docs.forEach(d => { obj[d.id] = d.data().password })
      setStudentPasswords(obj)
    })
    unsubs.push(u2)

    // Teachers
    const u3 = onSnapshot(collection(db, 'teachers'), snap => {
      setTeachers(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u3)

    // Teacher Passwords
    const u4 = onSnapshot(collection(db, 'teacherPasswords'), snap => {
      const obj = {}
      snap.docs.forEach(d => { obj[d.id] = d.data().password })
      setTeacherPasswords(obj)
    })
    unsubs.push(u4)

    // HODs
    const u5 = onSnapshot(collection(db, 'hods'), snap => {
      const obj = {}
      snap.docs.forEach(d => { obj[d.id] = { ...d.data(), hodId: d.id } })
      setHods(obj)
    })
    unsubs.push(u5)

    // HOD Passwords
    const u6 = onSnapshot(collection(db, 'hodPasswords'), snap => {
      const obj = {}
      snap.docs.forEach(d => { obj[d.id] = d.data().password })
      setHodPasswords(obj)
    })
    unsubs.push(u6)

    // Classes
    const u7 = onSnapshot(collection(db, 'classes'), snap => {
      setClasses(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u7)

    // Subjects
    const u8 = onSnapshot(collection(db, 'subjects'), snap => {
      setSubjects(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u8)

    // Attendance
    const u9 = onSnapshot(collection(db, 'attendance'), snap => {
      setAttendance(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u9)

    // Leaves
    const u10 = onSnapshot(collection(db, 'leaves'), snap => {
      setLeaves(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u10)

    // Notifications
    const u11 = onSnapshot(collection(db, 'notifications'), snap => {
      setNotifications(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u11)

    // Marks
    const u12 = onSnapshot(collection(db, 'marks'), snap => {
      setMarks(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u12)

    // Fees (class-wise structure set by admin)
    const u13 = onSnapshot(collection(db, 'fees'), snap => {
      setFees(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u13)

    // Fee Payments (per student)
    const u14 = onSnapshot(collection(db, 'feePayments'), snap => {
      setFeePayments(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u14)

    // Notices (admin board)
    const u15 = onSnapshot(collection(db, 'notices'), snap => {
      setNotices(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u15)

    // Timetables
    const u16 = onSnapshot(collection(db, 'timetables'), snap => {
      setTimetables(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u16)

    // Assignments (teacher uploads)
    const u17 = onSnapshot(collection(db, 'assignments'), snap => {
      setAssignments(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u17)

    // Submissions (student submissions)
    const u18 = onSnapshot(collection(db, 'submissions'), snap => {
      setSubmissions(snap.docs.map(d => ({ ...d.data(), id: d.id })))
    })
    unsubs.push(u18)

    // Note: setLoading(false) is now called inside admin onSnapshot above
    return () => unsubs.forEach(u => u())
  }, [])

  // ── CREATE ADMIN ──────────────────────────────────────────────────────────
  const createAdmin = async (collegeId, name, email, password) => {
    if (adminState.created) return { success: false, msg: 'Admin already exists.' }
    if (collegeId !== COLLEGE_SECRET) return { success: false, msg: 'Invalid College ID.' }
    if (!name.trim() || !email.trim() || !password.trim()) return { success: false, msg: 'All fields required.' }
    if (password.length < 4) return { success: false, msg: 'Password must be at least 4 characters.' }
    const data = { created: true, name: name.trim(), email: email.trim(), password }
    await setDoc(doc(db, 'config', 'admin'), data)
    return { success: true }
  }

  // ── LOGIN ─────────────────────────────────────────────────────────────────
  const login = (identifier, password, role) => {
    if (role === 'admin') {
      if (!adminState.created) return { success: false, msg: 'Admin not set up yet.' }
      if (identifier === adminState.email && password === adminState.password) {
        const user = { name: adminState.name, role: 'admin', email: identifier }
        setCurrentUser(user)
        localStorage.setItem('vsit_user', JSON.stringify(user))
        return { success: true }
      }
      return { success: false, msg: 'Invalid admin credentials.' }
    }
    if (role === 'hod') {
      const hod = hods[identifier.toUpperCase()]
      if (!hod) return { success: false, msg: 'HOD ID not found. Contact admin.' }
      const correctPw = hodPasswords[hod.hodId]
      if (!correctPw) return { success: false, msg: 'Password not set. Contact admin.' }
      if (password !== correctPw) return { success: false, msg: 'Incorrect password.' }
      const hodUser = { ...hod, role: 'hod' }
      setCurrentUser(hodUser)
      localStorage.setItem('vsit_user', JSON.stringify(hodUser))
      return { success: true }
    }
    if (role === 'teacher') {
      const teacher = teachers.find(t => t.teacherId?.toLowerCase() === identifier.toLowerCase())
      if (!teacher) return { success: false, msg: 'Teacher ID not found. Contact admin.' }
      const correctPw = teacherPasswords[teacher.teacherId]
      if (!correctPw) return { success: false, msg: 'Password not set. Contact admin.' }
      if (password !== correctPw) return { success: false, msg: 'Incorrect password.' }
      const teacherUser = { ...teacher, role: 'teacher' }
      setCurrentUser(teacherUser)
      localStorage.setItem('vsit_user', JSON.stringify(teacherUser))
      return { success: true }
    }
    if (role === 'student') {
      const student = students.find(s => s.rollNo?.toLowerCase() === identifier.toLowerCase())
      if (!student) return { success: false, msg: 'Roll number not found. Contact admin.' }
      // NOTE: locked students CAN login — only attendance is blocked
      const correctPw = studentPasswords[student.rollNo]
      if (!correctPw) return { success: false, msg: 'Password not set. Contact admin.' }
      if (password !== correctPw) return { success: false, msg: 'Incorrect password.' }
      const studentUser = { ...student, role: 'student' }
      setCurrentUser(studentUser)
      localStorage.setItem('vsit_user', JSON.stringify(studentUser))
      return { success: true }
    }
    return { success: false, msg: 'Invalid credentials.' }
  }

  const logout = () => {
    setCurrentUser(null)
    localStorage.removeItem('vsit_user')
  }

  // ── ADMIN CREDENTIALS ─────────────────────────────────────────────────────
  const updateAdminCredentials = async (currentPassword, updates) => {
    if (currentPassword !== adminState.password) return { success: false, msg: 'Current password is incorrect.' }
    const updated = {
      created: true,
      name: updates.newName || adminState.name,
      email: updates.newEmail || adminState.email,
      password: updates.newPassword || adminState.password,
    }
    await setDoc(doc(db, 'config', 'admin'), updated)
    const updatedUser = { ...currentUser, name: updated.name, email: updated.email }
    setCurrentUser(updatedUser)
    localStorage.setItem('vsit_user', JSON.stringify(updatedUser))
    return { success: true }
  }

  // ── DELETE ADMIN ACCOUNT ─────────────────────────────────────────────────
  const deleteAdmin = async (currentPassword) => {
    if (currentPassword !== adminState.password) {
      return { success: false, msg: 'Current password is incorrect.' }
    }
    await setDoc(doc(db, 'config', 'admin'), { created: false, name: '', email: '', password: '' })
    setCurrentUser(null)
    localStorage.removeItem('vsit_user')
    return { success: true }
  }

  // ── TEACHER PASSWORD ──────────────────────────────────────────────────────
  const adminSetTeacherPassword = async (teacherId, newPassword) => {
    await setDoc(doc(db, 'teacherPasswords', teacherId), { password: newPassword })
  }
  const teacherResetPassword = async (teacherId, currentPassword, newPassword) => {
    if (teacherPasswords[teacherId] !== currentPassword) return { success: false, msg: 'Current password is incorrect.' }
    await setDoc(doc(db, 'teacherPasswords', teacherId), { password: newPassword })
    return { success: true }
  }

  // ── STUDENT PASSWORD ──────────────────────────────────────────────────────
  const adminSetStudentPassword = async (rollNo, newPassword) => {
    await setDoc(doc(db, 'studentPasswords', rollNo), { password: newPassword })
  }
  const studentResetPassword = async (rollNo, currentPassword, newPassword) => {
    if (studentPasswords[rollNo] !== currentPassword) return { success: false, msg: 'Current password is incorrect.' }
    await setDoc(doc(db, 'studentPasswords', rollNo), { password: newPassword })
    return { success: true }
  }

  // ── HOD PASSWORD ──────────────────────────────────────────────────────────
  const adminSetHodPassword = async (hodId, newPassword) => {
    await setDoc(doc(db, 'hodPasswords', hodId), { password: newPassword })
  }
  const hodResetPassword = async (hodId, currentPassword, newPassword) => {
    if (hodPasswords[hodId] !== currentPassword) return { success: false, msg: 'Current password is incorrect.' }
    await setDoc(doc(db, 'hodPasswords', hodId), { password: newPassword })
    return { success: true }
  }

  // ── HOD CRUD ──────────────────────────────────────────────────────────────
  const addHod = async (hod, initialPassword) => {
    const id = hod.hodId.toUpperCase()
    await setDoc(doc(db, 'hods', id), { ...hod, hodId: id })
    if (initialPassword) await setDoc(doc(db, 'hodPasswords', id), { password: initialPassword })
  }
  const updateHod = async (hodId, data) => {
    await updateDoc(doc(db, 'hods', hodId), data)
  }
  const deleteHod = async (hodId) => {
    await deleteDoc(doc(db, 'hods', hodId))
    await deleteDoc(doc(db, 'hodPasswords', hodId))
  }

  // ── TEACHERS ─────────────────────────────────────────────────────────────
  const addTeacher = async (teacher, initialPassword) => {
    const ref = await addDoc(collection(db, 'teachers'), teacher)
    if (initialPassword) await setDoc(doc(db, 'teacherPasswords', teacher.teacherId), { password: initialPassword })
  }
  const updateTeacher = async (id, data) => {
    await updateDoc(doc(db, 'teachers', id), data)
  }
  const deleteTeacher = async (id) => {
    const teacher = teachers.find(t => t.id === id)
    await deleteDoc(doc(db, 'teachers', id))
    if (teacher) await deleteDoc(doc(db, 'teacherPasswords', teacher.teacherId))
  }

  // ── STUDENTS ─────────────────────────────────────────────────────────────
  const addStudent = async (student, initialPassword) => {
    await addDoc(collection(db, 'students'), student)
    if (initialPassword) await setDoc(doc(db, 'studentPasswords', student.rollNo), { password: initialPassword })
  }
  const updateStudent = async (id, data) => {
    await updateDoc(doc(db, 'students', id), data)
  }
  const deleteStudent = async (id) => {
    const student = students.find(s => s.id === id)
    await deleteDoc(doc(db, 'students', id))
    if (student) await deleteDoc(doc(db, 'studentPasswords', student.rollNo))
  }
  const lockStudent   = async (id) => await updateDoc(doc(db, 'students', id), { locked: true })
  const unlockStudent = async (id) => await updateDoc(doc(db, 'students', id), { locked: false })

  // ── CLASSES ──────────────────────────────────────────────────────────────
  const addClass    = async (cls)      => await addDoc(collection(db, 'classes'), cls)
  const updateClass = async (id, data) => await updateDoc(doc(db, 'classes', id), data)
  const deleteClass = async (id)       => await deleteDoc(doc(db, 'classes', id))

  // ── SUBJECTS ─────────────────────────────────────────────────────────────
  const addSubject    = async (s)      => await addDoc(collection(db, 'subjects'), s)
  const updateSubject = async (id, d)  => await updateDoc(doc(db, 'subjects', id), d)
  const deleteSubject = async (id)     => await deleteDoc(doc(db, 'subjects', id))

  // ── ATTENDANCE ───────────────────────────────────────────────────────────
  const markAttendance = async (records) => {
    for (const r of records) {
      // Skip locked students — attendance cannot be marked for them
      const student = students.find(s => s.id === r.studentId)
      if (student?.locked) continue
      await addDoc(collection(db, 'attendance'), { ...r, id: undefined })
    }
  }
  const getStudentAttendance = (studentId) => attendance.filter(a => a.studentId === studentId)
  const getAttendanceByDate  = (date)       => attendance.filter(a => a.date === date)
  const getAttendanceByClass = (className)  => {
    const ids = students.filter(s => s.class === className).map(s => s.id)
    return attendance.filter(a => ids.includes(a.studentId))
  }

  // ── LEAVES ───────────────────────────────────────────────────────────────
  const applyLeave        = async (leave)      => await addDoc(collection(db, 'leaves'), { ...leave, status: 'Pending', appliedOn: today })
  const updateLeaveStatus = async (id, status) => await updateDoc(doc(db, 'leaves', id), { status })

  // ── NOTIFICATIONS ────────────────────────────────────────────────────────
  const markNotificationRead = async (id)    => await updateDoc(doc(db, 'notifications', id), { read: true })
  const addNotification      = async (notif) => await addDoc(collection(db, 'notifications'), { ...notif, date: today, read: false })

  // ── MARKS ─────────────────────────────────────────────────────────────────
  const addMark    = async (mark)      => await addDoc(collection(db, 'marks'), mark)
  const updateMark = async (id, data)  => await updateDoc(doc(db, 'marks', id), data)
  const deleteMark = async (id)        => await deleteDoc(doc(db, 'marks', id))
  const getStudentMarks = (studentId)  => marks.filter(m => m.studentId === studentId)

  // ── FEES ──────────────────────────────────────────────────────────────────
  // fee structure: { className, department, totalAmount, dueDate, accountNo, ifscCode, description }
  const addFee    = async (fee)      => await addDoc(collection(db, 'fees'), { ...fee, createdAt: today })
  const updateFee = async (id, data) => await updateDoc(doc(db, 'fees', id), data)
  const deleteFee = async (id)       => await deleteDoc(doc(db, 'fees', id))

  // Get fee structure for a student (match by class + department)
  const getStudentFee = (className, department) =>
    fees.find(f => f.className === className && f.department === department) || null

  // feePayments: { studentId, rollNo, feeId, amountPaid, paidOn, status, transactionId }
  const recordFeePayment = async (payment) =>
    await addDoc(collection(db, 'feePayments'), { ...payment, paidOn: today })

  const updateFeePayment = async (id, data) =>
    await updateDoc(doc(db, 'feePayments', id), data)

  const getStudentFeePayments = (studentId) =>
    feePayments.filter(p => p.studentId === studentId)

  // ── NOTICES ───────────────────────────────────────────────────────────────
  const addNotice    = async (notice) => await addDoc(collection(db, 'notices'), { ...notice, date: today, createdAt: Date.now() })
  const updateNotice = async (id, data) => await updateDoc(doc(db, 'notices', id), data)
  const deleteNotice = async (id) => await deleteDoc(doc(db, 'notices', id))

  // Mark notices as read for a user (stored locally in state)
  const markNoticeRead = (userId, noticeIds) => {
    setNoticeReads(prev => {
      const existing = prev[userId] || []
      const merged = [...new Set([...existing, ...noticeIds])]
      return { ...prev, [userId]: merged }
    })
  }

  // ── ASSIGNMENTS (Cloudinary upload) ──────────────────────────────────────
  const CLOUDINARY_CLOUD  = 'hkqrp5oc'
  const CLOUDINARY_PRESET = 'vsit_assignments'

  const uploadToCloudinary = (file, onProgress) => {
    return new Promise((resolve, reject) => {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', CLOUDINARY_PRESET)

      // Cloudinary requires resource_type in the URL, not FormData
      // Use 'image' for images, 'raw' for everything else (PDF, Word, PPT)
      const isImage = file.type.startsWith('image/')
      const resourceType = isImage ? 'image' : 'raw'
      const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/${resourceType}/upload`

      const xhr = new XMLHttpRequest()
      xhr.open('POST', url)

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100))
        }
      }
      xhr.onload = () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText)
          resolve({
            url:          data.secure_url,
            publicId:     data.public_id,
            resourceType: resourceType,
            fileName:     file.name,
            fileType:     file.type,
            fileSize:     file.size,
          })
        } else {
          const err = JSON.parse(xhr.responseText || '{}')
          reject(new Error(err?.error?.message || 'Upload failed'))
        }
      }
      xhr.onerror = () => reject(new Error('Network error'))
      xhr.send(formData)
    })
  }

  const uploadAssignment = async (file, meta, onProgress) => {
    const result = await uploadToCloudinary(file, onProgress)
    const docRef = await addDoc(collection(db, 'assignments'), {
      ...meta,
      fileUrl:   result.url,
      publicId:  result.publicId,
      fileName:  result.fileName,
      fileType:  result.fileType,
      fileSize:  result.fileSize,
      createdAt: Date.now(),
      date:      today,
    })
    return { id: docRef.id, url: result.url }
  }

  const deleteAssignment = async (assignment) => {
    // Delete all submissions for this assignment
    const subs = submissions.filter(s => s.assignmentId === assignment.id)
    for (const s of subs) {
      await deleteDoc(doc(db, 'submissions', s.id))
    }
    await deleteDoc(doc(db, 'assignments', assignment.id))
  }

  // ── SUBMISSIONS (Cloudinary upload) ──────────────────────────────────────
  const submitAssignment = async (file, meta, onProgress) => {
    const result = await uploadToCloudinary(file, onProgress)
    const existing = submissions.find(s => s.assignmentId === meta.assignmentId && s.studentId === meta.studentId)
    if (existing) {
      await updateDoc(doc(db, 'submissions', existing.id), {
        fileUrl:     result.url,
        publicId:    result.publicId,
        fileName:    result.fileName,
        fileType:    result.fileType,
        fileSize:    result.fileSize,
        submittedAt: Date.now(),
        date:        today,
        status:      'Submitted',
      })
      return { id: existing.id, url: result.url }
    } else {
      const docRef = await addDoc(collection(db, 'submissions'), {
        ...meta,
        fileUrl:     result.url,
        publicId:    result.publicId,
        fileName:    result.fileName,
        fileType:    result.fileType,
        fileSize:    result.fileSize,
        submittedAt: Date.now(),
        date:        today,
        status:      'Submitted',
      })
      return { id: docRef.id, url: result.url }
    }
  }

  const gradeSubmission = async (id, grade, feedback) =>
    await updateDoc(doc(db, 'submissions', id), { grade, feedback, gradedAt: today })

  // ── TIMETABLE ─────────────────────────────────────────────────────────────
  // Each doc = one day's schedule for a class+dept
  // id format: className_department_day (e.g. CSE-A_CSE_Monday)
  const saveTimetableDay = async (className, department, day, slots) => {
    const docId = `${className}__${department}__${day}`.replace(/[^a-zA-Z0-9_-]/g, '_')
    await setDoc(doc(db, 'timetables', docId), { className, department, day, slots, updatedAt: today })
  }
  const deleteTimetableDay = async (id) => await deleteDoc(doc(db, 'timetables', id))

  const getTimetableForClass = (className, department) =>
    timetables.filter(t => t.className === className && t.department === department)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🎓</div>
          <p className="text-gray-700 font-bold text-lg">Virendra Swaroop Institute of Technology</p>
          <p className="text-gray-400 text-sm mt-2">Connecting to server...</p>
          <div className="mt-4 flex justify-center gap-1">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay:'0ms'}}></div>
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay:'150ms'}}></div>
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay:'300ms'}}></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      adminCreated: adminState.created,
      createAdmin,
      adminProfile: { name: adminState.name, email: adminState.email, collegeId: COLLEGE_SECRET },
      updateAdminCredentials, deleteAdmin,
      teacherPasswords, adminSetTeacherPassword, teacherResetPassword,
      studentPasswords, adminSetStudentPassword, studentResetPassword,
      hods, addHod, updateHod, deleteHod,
      hodPasswords, adminSetHodPassword, hodResetPassword,
      lockStudent, unlockStudent,
      marks, addMark, updateMark, deleteMark, getStudentMarks,
      fees, addFee, updateFee, deleteFee, getStudentFee,
      feePayments, recordFeePayment, updateFeePayment, getStudentFeePayments,
      notices, addNotice, updateNotice, deleteNotice,
      noticeReads, markNoticeRead,
      timetables, saveTimetableDay, deleteTimetableDay, getTimetableForClass,
      assignments, uploadAssignment, deleteAssignment,
      submissions, submitAssignment, gradeSubmission,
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
