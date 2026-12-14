import React, { useState, useRef } from 'react'
import { useApp } from '../context/AppContext'

function dlUrl(url, fileName) {
  if (!url) return '#'
  const safeName = (fileName || 'file').replace(/[^a-zA-Z0-9._-]/g, '_')
  if (url.includes('/raw/upload/'))   return url.replace('/raw/upload/',   `/raw/upload/fl_attachment:${safeName}/`)
  if (url.includes('/image/upload/')) return url.replace('/image/upload/', `/image/upload/fl_attachment:${safeName}/`)
  return url.replace('/upload/', `/upload/fl_attachment:${safeName}/`)
}

function fileIcon(type = '') {
  if (type.includes('pdf'))   return '📄'
  if (type.includes('image')) return '🖼️'
  if (type.includes('word') || type.includes('document')) return '📝'
  if (type.includes('presentation')) return '📊'
  return '📎'
}
function fmtSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB'
  return (bytes/(1024*1024)).toFixed(1) + ' MB'
}

const ACCEPT = '.pdf,.png,.jpg,.jpeg,.doc,.docx,.ppt,.pptx,.txt'

export default function StudentAssignments() {
  const { currentUser, assignments, submissions, submitAssignment } = useApp()

  const myClass = currentUser?.class
  const myDept  = currentUser?.department

  // Only show assignments for student's class + department
  const myAssignments = assignments.filter(a =>
    a.className === myClass && a.department === myDept
  ).sort((a, b) => (b.createdAt||0) - (a.createdAt||0))

  // Student's own submissions
  const mySubmissions = submissions.filter(s => s.studentId === currentUser?.id)

  const getMySubmission = (assignmentId) =>
    mySubmissions.find(s => s.assignmentId === assignmentId) || null

  // ── Submit modal ──────────────────────────────────────────────────────────
  const [submitModal, setSubmitModal] = useState(null) // assignment obj
  const [file, setFile]               = useState(null)
  const [progress, setProgress]       = useState(0)
  const [submitting, setSubmitting]   = useState(false)
  const [submitDone, setSubmitDone]   = useState(false)
  const [submitError, setSubmitError] = useState('')
  const fileRef                       = useRef()

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (f.size > 20 * 1024 * 1024) { setSubmitError('File too large. Max 20MB.'); return }
    setFile(f); setSubmitError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitError('')
    if (!file) { setSubmitError('Please select a file.'); return }

    setSubmitting(true); setProgress(0)
    try {
      await submitAssignment(file, {
        assignmentId:   submitModal.id,
        assignmentTitle: submitModal.title,
        studentId:      currentUser.id,
        rollNo:         currentUser.rollNo,
        studentName:    currentUser.name,
        className:      myClass,
        department:     myDept,
        teacherId:      submitModal.teacherId,
      }, setProgress)
      setSubmitDone(true)
      setTimeout(() => {
        setSubmitModal(null); setFile(null); setSubmitDone(false); setProgress(0)
      }, 2000)
    } catch (err) {
      setSubmitError('Submission failed. Check internet connection.')
    }
    setSubmitting(false)
  }

  if (!myClass || !myDept) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">Assignments</h2>
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">📋</div>
          <p className="font-semibold text-gray-500">Class not assigned yet</p>
          <p className="text-gray-400 text-sm mt-1">Contact admin or HOD.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Assignments</h2>
        <p className="text-gray-500 text-sm mt-1">{myClass} • {myDept}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total',     value: myAssignments.length,                          color: 'text-blue-700',   bg: 'bg-blue-50',   icon: '📋' },
          { label: 'Submitted', value: mySubmissions.length,                          color: 'text-green-700',  bg: 'bg-green-50',  icon: '✅' },
          { label: 'Pending',   value: myAssignments.filter(a => !getMySubmission(a.id) && new Date(a.dueDate) >= new Date()).length,
                                                                                       color: 'text-orange-700', bg: 'bg-orange-50', icon: '⏳' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} rounded-2xl p-3 text-center`}>
            <div className="text-xl mb-0.5">{c.icon}</div>
            <div className={`text-xl font-black ${c.color}`}>{c.value}</div>
            <div className="text-xs text-gray-500">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Assignment list */}
      {myAssignments.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">📭</div>
          <p className="font-semibold text-gray-500">No assignments yet</p>
          <p className="text-gray-400 text-sm mt-1">Your teacher will upload assignments here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myAssignments.map(a => {
            const mySub   = getMySubmission(a.id)
            const overdue = new Date(a.dueDate) < new Date()
            const canSubmit = !overdue || !mySub // allow resubmit even if overdue

            return (
              <div key={a.id} className={`bg-white rounded-2xl shadow-sm border-l-4 p-5 ${
                mySub          ? 'border-green-500'
                : overdue      ? 'border-red-400'
                : 'border-blue-400'
              }`}>
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{fileIcon(a.fileType)}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800">{a.title}</h3>
                    {a.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.description}</p>}

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {a.subject && <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full font-medium">{a.subject}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${overdue ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {overdue ? '⏰ Due was' : '📅 Due'}: {a.dueDate}
                      </span>
                      <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
                        👨‍🏫 {a.teacherName}
                      </span>
                    </div>

                    {/* Submission status */}
                    {mySub ? (
                      <div className="mt-3 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-green-700">✅ Submitted</p>
                            <p className="text-xs text-gray-500 mt-0.5">{fileIcon(mySub.fileType)} {mySub.fileName} • {mySub.date}</p>
                            {mySub.grade && (
                              <p className="text-xs text-indigo-700 font-bold mt-1">🏆 Grade: {mySub.grade} {mySub.feedback && `— ${mySub.feedback}`}</p>
                            )}
                          </div>
                          <div className="flex gap-1.5">
                            <a href={dlUrl(mySub.fileUrl, mySub.fileName)} target="_blank" rel="noreferrer"
                              className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1.5 rounded-lg font-medium">👁️</a>
                          </div>
                        </div>
                      </div>
                    ) : (
                      !overdue && (
                        <p className="text-xs text-orange-500 font-medium mt-2">⏳ Not submitted yet</p>
                      )
                    )}

                    <div className="flex gap-2 mt-3">
                      <a href={dlUrl(a.fileUrl, a.fileName)} target="_blank" rel="noreferrer"
                        className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-2 rounded-xl font-semibold">
                        📥 Download Assignment
                      </a>
                      {!overdue && (
                        <button onClick={() => { setSubmitModal(a); setFile(null); setSubmitDone(false); setSubmitError(''); setProgress(0) }}
                          className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-xl font-semibold">
                          {mySub ? '🔄 Resubmit' : '📤 Submit'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══ SUBMIT MODAL ══ */}
      {submitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            {submitDone ? (
              <div className="text-center py-4">
                <div className="text-5xl mb-3">✅</div>
                <h3 className="text-xl font-black text-green-600">Submitted!</h3>
                <p className="text-gray-500 text-sm mt-2">Your assignment has been submitted successfully.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">📤 Submit Assignment</h3>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{submitModal.title}</p>
                  </div>
                  <button onClick={() => setSubmitModal(null)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
                </div>

                <div className="bg-blue-50 rounded-xl px-4 py-3 mb-4 text-xs text-blue-700 space-y-0.5">
                  <p>📅 Due: <span className="font-bold">{submitModal.dueDate}</span></p>
                  <p>👨‍🏫 Teacher: <span className="font-bold">{submitModal.teacherName}</span></p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Your Submission File *</label>
                    <div onClick={() => fileRef.current?.click()}
                      className={`w-full border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                        file ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
                      }`}>
                      {file ? (
                        <div>
                          <p className="text-2xl mb-1">{fileIcon(file.type)}</p>
                          <p className="font-semibold text-gray-800 text-sm truncate">{file.name}</p>
                          <p className="text-xs text-gray-500">{fmtSize(file.size)}</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-3xl mb-1">📁</p>
                          <p className="text-sm text-gray-500">Tap to select file</p>
                          <p className="text-xs text-gray-400 mt-0.5">PDF • Image • Word • PPT</p>
                        </div>
                      )}
                      <input ref={fileRef} type="file" accept={ACCEPT} onChange={handleFileChange} className="hidden" />
                    </div>
                  </div>

                  {submitting && (
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Uploading...</span><span>{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div className="h-2 bg-green-500 rounded-full transition-all" style={{width:`${progress}%`}} />
                      </div>
                    </div>
                  )}

                  {submitError && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {submitError}</div>}

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setSubmitModal(null)}
                      className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                    <button type="submit" disabled={submitting}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-60">
                      {submitting ? '⏳ Submitting...' : '📤 Submit'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
