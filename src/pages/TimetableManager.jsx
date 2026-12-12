import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const SLOT_TYPES = ['Lecture','Lab','Tutorial','Break','Lunch','Free']

const emptySlot = { startTime:'', endTime:'', subject:'', subjectCode:'', faculty:'', facultyCode:'', room:'', type:'Lecture' }

export default function TimetableManager() {
  const { currentUser, students, teachers, hods, timetables, saveTimetableDay, deleteTimetableDay, getTimetableForClass } = useApp()
  const dept = currentUser?.department

  // All faculty for this dept: dept teachers + HOD itself
  const deptTeachers = teachers.filter(t => t.department === dept)
  const deptHod      = Object.values(hods || {}).find(h => h.department === dept)

  // Combined faculty list: HOD first, then teachers
  const facultyList = [
    ...(deptHod ? [{ name: deptHod.name, code: deptHod.hodId, label: `${deptHod.name} (HOD)` }] : []),
    ...deptTeachers.map(t => ({ name: t.name, code: t.teacherId, label: `${t.name} (${t.teacherId})` })),
  ]

  // Get unique classes in this dept
  const deptClasses = [...new Set(students.filter(s => s.department === dept && s.class).map(s => s.class))]

  const [selClass, setSelClass] = useState('')
  const [selDay, setSelDay]     = useState('Monday')
  const [slots, setSlots]       = useState([])
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)

  // Load existing timetable when class/day changes
  const loadDay = (cls, day) => {
    const existing = timetables.find(t => t.className === cls && t.department === dept && t.day === day)
    setSlots(existing ? existing.slots : [])
    setSaved(false)
  }

  const handleClassChange = (cls) => { setSelClass(cls); loadDay(cls, selDay) }
  const handleDayChange   = (day) => { setSelDay(day); loadDay(selClass, day) }

  const addSlot = () => setSlots(prev => [...prev, { ...emptySlot }])

  const updateSlot = (i, field, val) => {
    setSlots(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s))
  }

  const removeSlot = (i) => setSlots(prev => prev.filter((_, idx) => idx !== i))

  const moveSlot = (i, dir) => {
    setSlots(prev => {
      const arr = [...prev]
      const j = i + dir
      if (j < 0 || j >= arr.length) return arr
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
      return arr
    })
  }

  const handleSave = async () => {
    if (!selClass) return
    setSaving(true)
    await saveTimetableDay(selClass, dept, selDay, slots)
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClearDay = async () => {
    if (!selClass) return
    const existing = timetables.find(t => t.className === selClass && t.department === dept && t.day === selDay)
    if (existing) await deleteTimetableDay(existing.id)
    setSlots([])
  }

  // Check which days have timetable set for selected class
  const dayStatus = (day) => {
    const t = timetables.find(t => t.className === selClass && t.department === dept && t.day === day)
    return t ? t.slots.length : 0
  }

  const typeColor = { Lecture:'bg-blue-100 text-blue-700', Lab:'bg-purple-100 text-purple-700', Tutorial:'bg-green-100 text-green-700', Break:'bg-yellow-100 text-yellow-700', Lunch:'bg-orange-100 text-orange-700', Free:'bg-gray-100 text-gray-500' }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Timetable Manager</h2>
        <p className="text-gray-500 text-sm mt-1">Create class timetables. Students will see timetable once you assign it.</p>
      </div>

      {/* Class selector */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Select Class *</label>
            <select value={selClass} onChange={e => handleClassChange(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 bg-white">
              <option value="">— Select Class —</option>
              {deptClasses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {deptClasses.length === 0 && (
              <p className="text-xs text-orange-500 mt-1">No students found in your department yet.</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Department</label>
            <div className="border-2 border-gray-100 rounded-xl px-4 py-3 bg-gray-50 text-sm text-gray-600 font-medium">{dept}</div>
          </div>
        </div>
      </div>

      {selClass && (
        <>
          {/* Day selector with status */}
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Select Day</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {DAYS.map(day => {
                const count = dayStatus(day)
                return (
                  <button key={day} onClick={() => handleDayChange(day)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-all relative ${
                      selDay === day ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {day.slice(0,3)}
                    {count > 0 && (
                      <span className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold ${selDay === day ? 'bg-white text-indigo-700' : 'bg-green-500 text-white'}`}>
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Slots editor */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-gray-800">{selDay} — {selClass}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{slots.length} slot{slots.length !== 1 ? 's' : ''}</p>
              </div>
              <div className="flex gap-2">
                {slots.length > 0 && (
                  <button onClick={handleClearDay}
                    className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-xl font-semibold">
                    🗑️ Clear Day
                  </button>
                )}
                <button onClick={addSlot}
                  className="text-xs bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-2 rounded-xl font-semibold">
                  ➕ Add Slot
                </button>
              </div>
            </div>

            {slots.length === 0 ? (
              <div className="text-center py-10 text-gray-400">
                <div className="text-4xl mb-2">📅</div>
                <p className="text-sm">No slots yet for {selDay}</p>
                <button onClick={addSlot} className="mt-3 text-sm text-indigo-600 font-semibold hover:underline">+ Add first slot</button>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {slots.map((slot, i) => (
                  <div key={i} className="border-2 border-gray-100 rounded-2xl p-4 relative">
                    {/* Slot header */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-gray-500">Slot {i + 1}</span>
                      <div className="flex gap-1">
                        <button onClick={() => moveSlot(i, -1)} disabled={i === 0} className="w-6 h-6 bg-gray-100 rounded text-xs disabled:opacity-30 hover:bg-gray-200">↑</button>
                        <button onClick={() => moveSlot(i, 1)} disabled={i === slots.length-1} className="w-6 h-6 bg-gray-100 rounded text-xs disabled:opacity-30 hover:bg-gray-200">↓</button>
                        <button onClick={() => removeSlot(i)} className="w-6 h-6 bg-red-100 text-red-600 rounded text-xs hover:bg-red-200">×</button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Time */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Start Time *</label>
                        <input type="time" value={slot.startTime} onChange={e => updateSlot(i, 'startTime', e.target.value)}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">End Time *</label>
                        <input type="time" value={slot.endTime} onChange={e => updateSlot(i, 'endTime', e.target.value)}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400" />
                      </div>

                      {/* Type */}
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Type</label>
                        <div className="flex gap-1.5 flex-wrap">
                          {SLOT_TYPES.map(t => (
                            <button key={t} type="button" onClick={() => updateSlot(i, 'type', t)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${slot.type === t ? typeColor[t] + ' ring-2 ring-offset-1 ring-indigo-400' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Subject */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Subject</label>
                        <input type="text" value={slot.subject} onChange={e => updateSlot(i, 'subject', e.target.value.toUpperCase())}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                          placeholder="e.g. MATHEMATICS" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Subject Code</label>
                        <input type="text" value={slot.subjectCode} onChange={e => updateSlot(i, 'subjectCode', e.target.value.toUpperCase())}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                          placeholder="e.g. BCA-6001" />
                      </div>

                      {/* Faculty — dropdown from dept teachers + HOD */}
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Faculty Name</label>
                        <select
                          value={slot.faculty}
                          onChange={e => {
                            const selected = facultyList.find(f => f.name === e.target.value)
                            updateSlot(i, 'faculty', e.target.value)
                            if (selected) updateSlot(i, 'facultyCode', selected.code)
                            else updateSlot(i, 'facultyCode', '')
                          }}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 bg-white">
                          <option value="">— Select Faculty —</option>
                          {facultyList.map(f => (
                            <option key={f.code} value={f.name}>{f.label}</option>
                          ))}
                        </select>
                        {facultyList.length === 0 && (
                          <p className="text-xs text-orange-500 mt-1">No teachers found in your department. Add teachers first.</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Faculty Code <span className="text-gray-400 font-normal">(auto-filled)</span></label>
                        <input type="text" value={slot.facultyCode} readOnly
                          className="w-full border border-gray-100 rounded-xl px-3 py-2 text-sm bg-gray-50 text-gray-500 font-mono"
                          placeholder="Auto-filled on selection" />
                      </div>

                      {/* Room */}
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Location / Room</label>
                        <input type="text" value={slot.room} onChange={e => updateSlot(i, 'room', e.target.value)}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400"
                          placeholder="e.g. Room 301 / Lab A" />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Save button */}
                <button onClick={handleSave} disabled={saving}
                  className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all shadow-md ${
                    saved ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-indigo-600 to-purple-700 text-white hover:shadow-lg'
                  }`}>
                  {saving ? '⏳ Saving...' : saved ? '✅ Saved!' : `💾 Save ${selDay} Timetable`}
                </button>
              </div>
            )}
          </div>

          {/* Overview — all days */}
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h3 className="font-bold text-gray-700 mb-3">📅 Week Overview — {selClass}</h3>
            <div className="space-y-1">
              {DAYS.map(day => {
                const count = dayStatus(day)
                return (
                  <div key={day} onClick={() => handleDayChange(day)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all ${selDay === day ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-gray-50'}`}>
                    <span className={`text-sm font-semibold ${selDay === day ? 'text-indigo-700' : 'text-gray-700'}`}>{day}</span>
                    {count > 0
                      ? <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-semibold">✅ {count} slots</span>
                      : <span className="text-xs bg-gray-100 text-gray-400 px-2.5 py-1 rounded-full">Not set</span>
                    }
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
