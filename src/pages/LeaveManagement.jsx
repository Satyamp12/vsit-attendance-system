import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function LeaveManagement() {
  const { leaves, students, currentUser, applyLeave, updateLeaveStatus } = useApp()

  const isStudent = currentUser?.role === 'student'
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'teacher'

  const [showApplyModal, setShowApplyModal] = useState(false)
  const [form, setForm] = useState({ fromDate: '', toDate: '', reason: '' })
  const [filterStatus, setFilterStatus] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const displayLeaves = isStudent
    ? leaves.filter(l => l.studentId === currentUser.id)
    : filterStatus
      ? leaves.filter(l => l.status === filterStatus)
      : leaves

  const handleApply = (e) => {
    e.preventDefault()
    applyLeave({
      studentId: currentUser.id,
      studentName: currentUser.name,
      ...form,
    })
    setForm({ fromDate: '', toDate: '', reason: '' })
    setShowApplyModal(false)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  const statusColor = (status) => ({
    Pending: 'bg-yellow-100 text-yellow-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700',
  }[status] || 'bg-gray-100 text-gray-600')

  const counts = {
    all: leaves.length,
    Pending: leaves.filter(l => l.status === 'Pending').length,
    Approved: leaves.filter(l => l.status === 'Approved').length,
    Rejected: leaves.filter(l => l.status === 'Rejected').length,
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Leave Management</h2>
          <p className="text-gray-500 text-sm">{isStudent ? 'Apply and track your leaves' : 'Manage student leave requests'}</p>
        </div>
        {isStudent && (
          <button onClick={() => setShowApplyModal(true)} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-all">
            + Apply for Leave
          </button>
        )}
      </div>

      {submitted && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-5 py-3 text-sm">
          ✅ Leave application submitted successfully!
        </div>
      )}

      {/* Stats */}
      {isAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: counts.all, color: 'bg-gray-50 border-gray-200', text: 'text-gray-700' },
            { label: 'Pending', value: counts.Pending, color: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-700' },
            { label: 'Approved', value: counts.Approved, color: 'bg-green-50 border-green-200', text: 'text-green-700' },
            { label: 'Rejected', value: counts.Rejected, color: 'bg-red-50 border-red-200', text: 'text-red-700' },
          ].map((s, i) => (
            <div key={i} className={`border rounded-2xl p-5 ${s.color}`}>
              <div className={`text-3xl font-bold ${s.text}`}>{s.value}</div>
              <div className="text-sm text-gray-600 mt-1">{s.label} Leaves</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      {isAdmin && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex gap-2 flex-wrap">
            {['', 'Pending', 'Approved', 'Rejected'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {s || 'All'} {s && `(${counts[s]})`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Student', 'From', 'To', 'Reason', 'Applied On', 'Status', ...(isAdmin ? ['Actions'] : [])].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {displayLeaves.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No leave records found</td></tr>
              ) : (
                displayLeaves.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-xs">
                          {l.studentName?.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-800">{l.studentName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{l.fromDate}</td>
                    <td className="px-5 py-4 text-gray-600">{l.toDate}</td>
                    <td className="px-5 py-4 text-gray-600 max-w-xs">
                      <p className="truncate">{l.reason}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">{l.appliedOn}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${statusColor(l.status)}`}>
                        {l.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-4">
                        {l.status === 'Pending' ? (
                          <div className="flex gap-2">
                            <button onClick={() => updateLeaveStatus(l.id, 'Approved')}
                              className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100 font-medium">
                              ✅ Approve
                            </button>
                            <button onClick={() => updateLeaveStatus(l.id, 'Rejected')}
                              className="text-xs bg-red-50 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium">
                              ❌ Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">Apply for Leave</h3>
              <button onClick={() => setShowApplyModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleApply} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">From Date *</label>
                  <input required type="date" value={form.fromDate} onChange={e => setForm({...form, fromDate: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">To Date *</label>
                  <input required type="date" value={form.toDate} onChange={e => setForm({...form, toDate: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Reason *</label>
                <textarea required value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} rows={3}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Enter reason for leave..." />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowApplyModal(false)} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-medium hover:bg-indigo-700">Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
