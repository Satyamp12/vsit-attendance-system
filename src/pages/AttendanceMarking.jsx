import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function AttendanceMarking() {
  const { students, classes, subjects, attendance, markAttendance, currentUser } = useApp()

  const today = new Date().toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(today)
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [marks, setMarks] = useState({})
  const [saved, setSaved] = useState(false)

  const classStudents = students.filter(s => selectedClass ? s.class === selectedClass : false)
  const classSubjects = subjects.filter(s => selectedClass ? s.class === selectedClass : false)

  const getExisting = (studentId) => {
    return attendance.find(a => a.studentId === studentId && a.date === selectedDate && a.subject === selectedSubject)
  }

  const handleClassChange = (cls) => {
    setSelectedClass(cls)
    setSelectedSubject('')
    setMarks({})
    setSaved(false)
    // Pre-fill existing marks
    const existing = {}
    students.filter(s => s.class === cls).forEach(s => {
      const rec = attendance.find(a => a.studentId === s.id && a.date === selectedDate)
      if (rec) existing[s.id] = rec.status
    })
    setMarks(existing)
  }

  const handleSubjectChange = (subj) => {
    setSelectedSubject(subj)
    setSaved(false)
    const existing = {}
    classStudents.forEach(s => {
      const rec = attendance.find(a => a.studentId === s.id && a.date === selectedDate && a.subject === subj)
      if (rec) existing[s.id] = rec.status
      else existing[s.id] = 'Present'
    })
    setMarks(existing)
  }

  const setAll = (status) => {
    const newMarks = {}
    classStudents.forEach(s => { newMarks[s.id] = status })
    setMarks(newMarks)
  }

  const handleSave = () => {
    if (!selectedClass || !selectedSubject) return
    const records = classStudents.map(s => ({
      studentId: s.id,
      date: selectedDate,
      status: marks[s.id] || 'Present',
      subject: selectedSubject,
      markedBy: currentUser?.id,
    }))
    markAttendance(records)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const presentCount = Object.values(marks).filter(v => v === 'Present').length
  const absentCount = Object.values(marks).filter(v => v === 'Absent').length
  const leaveCount = Object.values(marks).filter(v => v === 'Leave').length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Mark Attendance</h2>
        <p className="text-gray-500 text-sm">Select class and subject to mark attendance</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">📅 Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">🏫 Class</label>
            <select
              value={selectedClass}
              onChange={e => handleClassChange(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Class</option>
              {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">📚 Subject</label>
            <select
              value={selectedSubject}
              onChange={e => handleSubjectChange(e.target.value)}
              disabled={!selectedClass}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-400"
            >
              <option value="">Select Subject</option>
              {classSubjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {selectedClass && selectedSubject && classStudents.length > 0 && (
        <>
          {/* Stats + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-3">
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">✅ Present: {presentCount}</span>
              <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">❌ Absent: {absentCount}</span>
              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">📝 Leave: {leaveCount}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setAll('Present')} className="text-sm bg-green-50 text-green-700 px-4 py-2 rounded-xl hover:bg-green-100 font-medium">All Present</button>
              <button onClick={() => setAll('Absent')} className="text-sm bg-red-50 text-red-700 px-4 py-2 rounded-xl hover:bg-red-100 font-medium">All Absent</button>
            </div>
          </div>

          {/* Student List */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Student</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Roll No</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {classStudents.map((s, i) => (
                  <tr key={s.id} className={`hover:bg-gray-50 ${s.locked ? 'opacity-50' : ''}`}>
                    <td className="px-5 py-4 text-gray-400">{i + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                          {s.name.charAt(0)}
                        </div>
                        <div>
                          <span className="font-medium text-gray-800">{s.name}</span>
                          {s.locked && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">🔒 Locked</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-500">{s.rollNo}</td>
                    <td className="px-5 py-4">
                      {s.locked ? (
                        <span className="text-xs text-gray-400 italic">Attendance locked</span>
                      ) : (
                      <div className="flex gap-2">
                        {['Present', 'Absent', 'Leave'].map(status => (
                          <button
                            key={status}
                            onClick={() => setMarks(prev => ({ ...prev, [s.id]: status }))}
                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                              marks[s.id] === status
                                ? status === 'Present' ? 'bg-green-500 text-white shadow'
                                  : status === 'Absent' ? 'bg-red-500 text-white shadow'
                                  : 'bg-yellow-500 text-white shadow'
                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3">
            {saved && (
              <span className="flex items-center gap-2 text-green-600 text-sm font-medium bg-green-50 px-4 py-2 rounded-xl">
                ✅ Attendance saved successfully!
              </span>
            )}
            <button
              onClick={handleSave}
              className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-sm"
            >
              💾 Save Attendance
            </button>
          </div>
        </>
      )}

      {selectedClass && selectedSubject && classStudents.length === 0 && (
        <div className="bg-white rounded-2xl p-12 shadow-sm text-center">
          <div className="text-5xl mb-4">👨‍🎓</div>
          <p className="text-gray-500">No students found in this class</p>
        </div>
      )}

      {(!selectedClass || !selectedSubject) && (
        <div className="bg-white rounded-2xl p-12 shadow-sm text-center">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-gray-500 font-medium">Select a class and subject to start marking attendance</p>
        </div>
      )}
    </div>
  )
}
