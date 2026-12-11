import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

const emptyForm = { name: '', section: '', grade: '', teacherId: '' }

export default function ClassManagement() {
  const { classes, teachers, students, addClass, updateClass, deleteClass } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowModal(true) }
  const openEdit = (c) => { setForm({ ...c, teacherId: String(c.teacherId) }); setEditingId(c.id); setShowModal(true) }
  const closeModal = () => { setShowModal(false); setEditingId(null); setForm(emptyForm) }

  const handleSubmit = (e) => {
    e.preventDefault()
    const totalStudents = students.filter(s => s.class === form.name).length
    if (editingId) updateClass(editingId, { ...form, teacherId: Number(form.teacherId), totalStudents })
    else addClass({ ...form, teacherId: Number(form.teacherId), totalStudents })
    closeModal()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Class Management</h2>
          <p className="text-gray-500 text-sm">{classes.length} classes configured</p>
        </div>
        <button onClick={openAdd} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700">
          + Add Class
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map(c => {
          const teacher = teachers.find(t => t.id === c.teacherId)
          const studentCount = students.filter(s => s.class === c.name).length
          return (
            <div key={c.id} className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition-all border border-gray-100">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center text-green-700 font-bold text-2xl">
                    {c.name}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">Class {c.name}</h3>
                    <p className="text-xs text-gray-400">Grade {c.grade} • Section {c.section}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg hover:bg-indigo-100">Edit</button>
                  <button onClick={() => setConfirmDelete(c.id)} className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded-lg hover:bg-red-100">Del</button>
                </div>
              </div>
              <div className="border-t border-gray-50 pt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Class Teacher</span>
                  <span className="font-medium text-gray-700">{teacher?.name || 'Not assigned'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Total Students</span>
                  <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">{studentCount}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{editingId ? 'Edit Class' : 'Add New Class'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Class Name *</label>
                  <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="10A" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Grade *</label>
                  <input required value={form.grade} onChange={e => setForm({...form, grade: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="10" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Section *</label>
                  <input required value={form.section} onChange={e => setForm({...form, section: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="A" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Class Teacher</label>
                  <select value={form.teacherId} onChange={e => setForm({...form, teacherId: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Select Teacher</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-medium hover:bg-indigo-700">
                  {editingId ? 'Update Class' : 'Add Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
            <div className="text-5xl mb-4">🗑️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Class?</h3>
            <p className="text-gray-500 text-sm mb-6">This will remove the class record.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 border border-gray-200 py-2.5 rounded-xl text-gray-600 font-medium">Cancel</button>
              <button onClick={() => { deleteClass(confirmDelete); setConfirmDelete(null) }} className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-medium hover:bg-red-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
