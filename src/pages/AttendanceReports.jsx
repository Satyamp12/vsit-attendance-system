import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function AttendanceReports() {
  const { students, attendance, classes, subjects, currentUser } = useApp()

  const [reportType, setReportType] = useState('daily')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedStudent, setSelectedStudent] = useState('')
  const [search, setSearch] = useState('')

  const isStudent = currentUser?.role === 'student'

  const getReportData = () => {
    let filtered = attendance

    if (isStudent) {
      filtered = filtered.filter(a => a.studentId === currentUser.id)
    } else {
      if (selectedClass) {
        const classStudentIds = students.filter(s => s.class === selectedClass).map(s => s.id)
        filtered = filtered.filter(a => classStudentIds.includes(a.studentId))
      }
      if (selectedStudent) {
        filtered = filtered.filter(a => a.studentId === Number(selectedStudent))
      }
    }

    if (reportType === 'daily') {
      filtered = filtered.filter(a => a.date === selectedDate)
    } else if (reportType === 'monthly') {
      filtered = filtered.filter(a => a.date.startsWith(selectedMonth))
    }

    return filtered
  }

  const reportData = getReportData()

  const getStudentSummary = () => {
    const summary = {}
    const targetStudents = isStudent
      ? [currentUser]
      : (selectedStudent
          ? students.filter(s => s.id === Number(selectedStudent))
          : selectedClass
            ? students.filter(s => s.class === selectedClass)
            : students)

    targetStudents.forEach(s => {
      const records = reportData.filter(a => a.studentId === s.id)
      summary[s.id] = {
        name: s.name,
        rollNo: s.rollNo,
        class: s.class,
        total: records.length,
        present: records.filter(r => r.status === 'Present').length,
        absent: records.filter(r => r.status === 'Absent').length,
        leave: records.filter(r => r.status === 'Leave').length,
      }
    })
    return Object.values(summary).filter(s => s.total > 0)
  }

  const summary = getStudentSummary()

  const filteredSummary = summary.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(search.toLowerCase())
  )

  const totalPresent = reportData.filter(a => a.status === 'Present').length
  const totalAbsent = reportData.filter(a => a.status === 'Absent').length
  const totalLeave = reportData.filter(a => a.status === 'Leave').length
  const overallRate = reportData.length > 0 ? Math.round((totalPresent / reportData.length) * 100) : 0

  const exportCSV = () => {
    const headers = ['Name', 'Roll No', 'Class', 'Total Days', 'Present', 'Absent', 'Leave', 'Attendance %']
    const rows = filteredSummary.map(s => [
      s.name, s.rollNo, s.class, s.total, s.present, s.absent, s.leave,
      s.total > 0 ? Math.round((s.present / s.total) * 100) + '%' : '0%'
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance_report_${reportType}_${selectedDate || selectedMonth}.csv`
    a.click()
  }

  const exportPDF = () => {
    const content = filteredSummary.map(s =>
      `${s.name} | ${s.rollNo} | ${s.class} | Present: ${s.present}/${s.total} | ${s.total > 0 ? Math.round((s.present / s.total) * 100) : 0}%`
    ).join('\n')
    const blob = new Blob([`ATTENDANCE REPORT\n${'='.repeat(60)}\nReport Type: ${reportType.toUpperCase()}\nDate: ${selectedDate || selectedMonth}\n\n${content}`], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance_report.txt`
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Attendance Reports</h2>
          <p className="text-gray-500 text-sm">View and export attendance data</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-green-700 transition-all text-sm">
            📊 Export CSV
          </button>
          <button onClick={exportPDF} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-red-700 transition-all text-sm">
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        {/* Report Type Tabs */}
        <div className="flex gap-2 bg-gray-100 rounded-xl p-1 w-fit">
          {['daily', 'monthly', 'student'].map(t => (
            <button key={t} onClick={() => setReportType(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${reportType === t ? 'bg-white shadow text-indigo-700' : 'text-gray-500'}`}>
              {t === 'daily' ? '📅 Daily' : t === 'monthly' ? '📆 Monthly' : '👤 Student-wise'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-4">
          {reportType === 'daily' && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
              <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          )}
          {reportType === 'monthly' && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
              <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
                className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          )}
          {!isStudent && (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Class</label>
                <select value={selectedClass} onChange={e => { setSelectedClass(e.target.value); setSelectedStudent('') }}
                  className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">All Classes</option>
                  {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Student</label>
                <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}
                  className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">All Students</option>
                  {(selectedClass ? students.filter(s => s.class === selectedClass) : students).map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
            <input type="text" placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: reportData.length, color: 'bg-blue-50 border-blue-200', textColor: 'text-blue-600' },
          { label: 'Present', value: totalPresent, color: 'bg-green-50 border-green-200', textColor: 'text-green-600' },
          { label: 'Absent', value: totalAbsent, color: 'bg-red-50 border-red-200', textColor: 'text-red-600' },
          { label: 'Overall Rate', value: overallRate + '%', color: 'bg-purple-50 border-purple-200', textColor: 'text-purple-600' },
        ].map((s, i) => (
          <div key={i} className={`border rounded-2xl p-5 ${s.color}`}>
            <div className={`text-3xl font-bold ${s.textColor}`}>{s.value}</div>
            <div className="text-sm text-gray-600 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Report Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Student', 'Roll No', 'Class', 'Total', 'Present', 'Absent', 'Leave', 'Attendance %'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredSummary.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No attendance data found</td></tr>
              ) : (
                filteredSummary.map((s, i) => {
                  const rate = s.total > 0 ? Math.round((s.present / s.total) * 100) : 0
                  return (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                            {s.name.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-gray-500">{s.rollNo}</td>
                      <td className="px-5 py-4">
                        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">{s.class}</span>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{s.total}</td>
                      <td className="px-5 py-4 text-green-600 font-semibold">{s.present}</td>
                      <td className="px-5 py-4 text-red-600 font-semibold">{s.absent}</td>
                      <td className="px-5 py-4 text-yellow-600 font-semibold">{s.leave}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2 w-20">
                            <div className={`h-2 rounded-full ${rate >= 75 ? 'bg-green-500' : rate >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                              style={{ width: `${rate}%` }} />
                          </div>
                          <span className={`text-xs font-bold ${rate >= 75 ? 'text-green-600' : rate >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {rate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
