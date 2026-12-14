import React, { useState, useRef } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

const ACCEPT = '.pdf,.png,.jpg,.jpeg,.doc,.docx,.ppt,.pptx,.txt'

// Convert Cloudinary URL to force-download URL
function dlUrl(url, fileName) {
  if (!url) return '#'
  const safeName = (fileName || 'file').replace(/[^a-zA-Z0-9._-]/g, '_')
  // Handle both image and raw Cloudinary URLs
  if (url.includes('/raw/upload/')) {
    return url.replace('/raw/upload/', `/raw/upload/fl_attachment:${safeName}/`)
  }
  if (url.includes('/image/upload/')) {
    return url.replace('/image/upload/', `/image/upload/fl_attachment:${safeName}/`)
  }
  if (url.includes('/auto/upload/')) {
    return url.replace('/auto/upload/', `/auto/upload/fl_attachment:${safeName}/`)
  }
  // fallback — insert fl_attachment after /upload/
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
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB'
  return (bytes/(1024*1024)).toFixed(1) + ' MB'
}

export default function TeacherAssignments() {
  const { currentUser, classes, assignments, submissions, uploadAssignment, deleteAssignment, gradeSubmission } = useApp()

  const isTeacher = currentUser?.role === 'teacher'
  const isHod     = currentUser?.role === 'hod'

  // Teacher's own assignments — by teacherId
  const myAssignments = assignments.filter(a =>
    a.teacherId === (currentUser?.teacherId || currentUser?.hodId)
  )

  // ── Upload form ──────────────────────────────────────────────────────────
  const [showForm, setShowForm]     = useState(false)
  const [form, setForm]             = useState({
    title: '', description: '', className: '', department: currentUser?.department || '',
    dueDate: '', subject: currentUser?.subject || '',
  })
  const [file, setFile]             = useState(null)
  const [progress, setProgress]     = useState(0)
  const [uploading, setUploading]   = useState(false)
  const [uploadDone, setUploadDone] = useState(false)
  const [formError, setFormError]   = useState('')
  const fileRef                     = useRef()

  const deptClasses = classes // show all classes; teacher can pick

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (f.size > 10 * 1024 * 1024) { setFormError('File size must be under 10MB.'); return }
    setFile(f); setFormError('')
  }

  const handleUpload = async (e) => {
    e.preventDefault(); setFormError('')
    if (!form.title.trim())     { setFormError('Title is required.'); return }
    if (!form.className)        { setFormError('Class is required.'); return }
    if (!form.department)       { setFormError('Department is required.'); return }
    if (!form.dueDate)          { setFormError('Due date is required.'); return }
    if (!file)                  { setFormError('Please select a file.'); return }

    setUploading(true); setProgress(0)
    try {
      await uploadAssignment(file, {
        title:       form.title.trim(),
        description: form.description.trim(),
        className:   form.className,
        department:  form.department,
        dueDate:     form.dueDate,
        subject:     form.subject.trim(),
        teacherId:   currentUser?.teacherId || currentUser?.hodId,
        teacherName: currentUser?.name,
        teacherRole: currentUser?.role,
      }, setProgress)
      setUploadDone(true)
      setTimeout(() => {
        setShowForm(false); setFile(null); setUploadDone(false); setProgress(0)
        setForm({ title:'', description:'', className:'', department: currentUser?.department || '', dueDate:'', subject: currentUser?.subject || '' })
      }, 1500)
    } catch (err) {
      setFormError('Upload failed. Check internet connection.')
    }
    setUploading(false)
  }

  // ── Submissions view ──────────────────────────────────────────────────────
  const [viewSubs, setViewSubs]     = useState(null) // assignment id
  const [gradeModal, setGradeModal] = useState(null) // submission obj
  const [grade, setGrade]           = useState('')
  const [feedback, setFeedback]     = useState('')

  const getSubmissions = (assignmentId) => submissions.filter(s => s.assignmentId === assignmentId)

  const handleGrade = async (e) => {
    e.preventDefault()
    if (!grade.trim()) return
    await gradeSubmission(gradeModal.id, grade.trim(), feedback.trim())
    setGradeModal(null); setGrade(''); setFeedback('')
  }

  // ── Delete confirm ────────────────────────────────────────────────────────
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Assignments</h2>
          <p className="text-gray-500 text-sm mt-1">Upload assignments for your class. Students can submit their work.</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow hover:shadow-md hover:scale-[1.02] transition-all">
          📤 Upload Assignment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Uploaded',   value: myAssignments.length,                                                          icon: '📋', color: 'text-blue-700',   bg: 'bg-blue-50' },
          { label: 'Submissions',value: submissions.filter(s => myAssignments.some(a => a.id === s.assignmentId)).length, icon: '📥', color: 'text-green-700', bg: 'bg-green-50' },
          { label: 'Pending',    value: myAssignments.reduce((n, a) => {
            const subs = getSubmissions(a.id).length
            const cls  = 0 // not tracking expected count
            return n + (new Date(a.dueDate) > new Date() ? 0 : subs)
          }, 0),                                                                                                         icon: '⏳', color: 'text-orange-700', bg: 'bg-orange-50' },
        ].map(c => (
          <div key={c.label} className={`${c.bg} rounded-2xl p-4`}>
            <div className="text-2xl mb-1">{c.icon}</div>
            <div className={`text-2xl font-black ${c.color}`}>{c.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Assignment list */}
      {myAssignments.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">📋</div>
          <p className="font-semibold text-gray-500">No assignments uploaded yet</p>
          <p className="text-gray-400 text-sm mt-1">Click "Upload Assignment" to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...myAssignments].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(a => {
            const subs    = getSubmissions(a.id)
            const overdue = new Date(a.dueDate) < new Date()
            return (
              <div key={a.id} className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="text-3xl">{fileIcon(a.fileType)}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-800 truncate">{a.title}</h3>
                      {a.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{a.description}</p>}
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">{a.className}</span>
                        <span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded-full font-medium">{a.subject || 'No subject'}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${overdue ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {overdue ? '⏰ Overdue' : '📅'} Due: {a.dueDate}
                        </span>
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{fmtSize(a.fileSize)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <a href={dlUrl(a.fileUrl, a.fileName)} target="_blank" rel="noreferrer"
                      className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-medium text-center">
                      👁️ View
                    </a>
                    <button onClick={() => setViewSubs(a.id)}
                      className="text-xs bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1.5 rounded-lg font-medium relative">
                      📥 Submissions
                      {subs.length > 0 && <span className="ml-1 bg-green-600 text-white text-xs rounded-full px-1.5 font-bold">{subs.length}</span>}
                    </button>
                    <button onClick={() => setDeleteConfirm(a)}
                      className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium">
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══ UPLOAD MODAL ══ */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">📤 Upload Assignment</h3>
              <button onClick={() => { setShowForm(false); setFile(null); setFormError('') }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Assignment Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Unit 1 Assignment — Data Structures" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Description / Instructions</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Instructions for students..." />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Class *</label>
                  <select value={form.className} onChange={e => setForm({...form, className: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option value="">— Select Class —</option>
                    {deptClasses.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Department *</label>
                  <select value={form.department} onChange={e => setForm({...form, department: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option value="">— Select Dept —</option>
                    {DEPARTMENTS.filter(d => d !== 'Other').map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Subject</label>
                  <input type="text" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Mathematics" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Due Date *</label>
                  <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              {/* File upload */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Assignment File * <span className="text-gray-400 font-normal">(PDF, Image, Word, PPT — max 10MB)</span></label>
                <div
                  onClick={() => fileRef.current?.click()}
                  className={`w-full border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    file ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
                  }`}>
                  {file ? (
                    <div>
                      <p className="text-2xl mb-1">{fileIcon(file.type)}</p>
                      <p className="font-semibold text-gray-800 text-sm truncate">{file.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{fmtSize(file.size)}</p>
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

              {/* Progress */}
              {uploading && (
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Uploading...</span><span>{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="h-2 bg-indigo-600 rounded-full transition-all" style={{width:`${progress}%`}} />
                  </div>
                </div>
              )}

              {uploadDone && (
                <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm font-semibold text-center">✅ Uploaded Successfully!</div>
              )}

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {formError}</div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setFile(null); setFormError('') }}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit" disabled={uploading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-60">
                  {uploading ? '⏳ Uploading...' : '📤 Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ SUBMISSIONS MODAL ══ */}
      {viewSubs && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">📥 Student Submissions</h3>
                <p className="text-xs text-gray-500 mt-0.5">{assignments.find(a=>a.id===viewSubs)?.title}</p>
              </div>
              <button onClick={() => setViewSubs(null)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>
            {getSubmissions(viewSubs).length === 0 ? (
              <p className="text-center text-gray-400 py-8">No submissions yet.</p>
            ) : (
              <div className="space-y-3">
                {getSubmissions(viewSubs).map(s => (
                  <div key={s.id} className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{s.studentName}</p>
                        <p className="text-xs text-gray-400">Roll: {s.rollNo} • {s.date}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{fileIcon(s.fileType)} {s.fileName} ({fmtSize(s.fileSize)})</p>
                        {s.grade && (
                          <p className="text-xs text-green-700 font-bold mt-1">Grade: {s.grade} {s.feedback && `• ${s.feedback}`}</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <a href={dlUrl(s.fileUrl, s.fileName)} target="_blank" rel="noreferrer"
                          className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-medium">
                          📥 View
                        </a>
                        <button onClick={() => { setGradeModal(s); setGrade(s.grade||''); setFeedback(s.feedback||'') }}
                          className="text-xs bg-yellow-50 text-yellow-700 hover:bg-yellow-100 px-3 py-1.5 rounded-lg font-medium">
                          ✏️ Grade
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setViewSubs(null)} className="mt-5 w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium text-sm hover:bg-gray-50">Close</button>
          </div>
        </div>
      )}

      {/* ══ GRADE MODAL ══ */}
      {gradeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <h3 className="text-lg font-bold text-gray-800 mb-1">✏️ Grade Submission</h3>
            <p className="text-sm text-gray-500 mb-4">{gradeModal.studentName} — {gradeModal.rollNo}</p>
            <form onSubmit={handleGrade} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Grade / Marks *</label>
                <input type="text" value={grade} onChange={e => setGrade(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. A+ or 85/100" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Feedback</label>
                <textarea value={feedback} onChange={e => setFeedback(e.target.value)} rows={3}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Optional feedback..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setGradeModal(null)} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                <button type="submit" className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-3 rounded-xl font-semibold text-sm">Save Grade</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ DELETE CONFIRM ══ */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-5xl mb-3">🗑️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Assignment?</h3>
            <p className="text-sm text-gray-500 mb-6">All student submissions will also be deleted.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
              <button onClick={async () => { await deleteAssignment(deleteConfirm); setDeleteConfirm(null) }}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold text-sm hover:bg-red-600">🗑️ Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
