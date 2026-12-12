import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

const typeColor = {
  Lecture:  { bg: 'bg-white',       border: 'border-blue-200',   badge: 'bg-blue-600 text-white',        label: 'LECTURE'  },
  Lab:      { bg: 'bg-purple-50',   border: 'border-purple-200', badge: 'bg-purple-600 text-white',      label: 'LAB'      },
  Tutorial: { bg: 'bg-green-50',    border: 'border-green-200',  badge: 'bg-green-600 text-white',       label: 'TUTORIAL' },
  Break:    { bg: 'bg-yellow-50',   border: 'border-yellow-200', badge: 'bg-yellow-500 text-white',      label: 'BREAK'    },
  Lunch:    { bg: 'bg-orange-50',   border: 'border-orange-200', badge: 'bg-orange-500 text-white',      label: 'LUNCH'    },
  Free:     { bg: 'bg-gray-50',     border: 'border-gray-200',   badge: 'bg-gray-400 text-white',        label: 'FREE'     },
}

function fmt12(time24) {
  if (!time24) return ''
  const [h, m] = time24.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12  = h % 12 || 12
  return `${h12.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')} ${ampm}`
}

const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })

export default function StudentTimetable() {
  const { currentUser, getTimetableForClass, timetables } = useApp()

  const myClass = currentUser?.class
  const myDept  = currentUser?.department

  // Check if HOD has assigned any timetable for this class
  const myTimetables = myClass && myDept
    ? timetables.filter(t => t.className === myClass && t.department === myDept)
    : []

  const hasTimetable = myTimetables.length > 0

  const [activeDay, setActiveDay] = useState(
    DAYS.includes(today) ? today : 'Monday'
  )

  const getDaySlots = (day) => {
    const t = myTimetables.find(t => t.day === day)
    return t ? t.slots : []
  }

  const activeSlots = getDaySlots(activeDay)

  if (!myClass || !myDept) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">My Timetable</h2>
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">📅</div>
          <p className="font-semibold text-gray-500">Class or department not assigned</p>
          <p className="text-gray-400 text-sm mt-1">Contact admin or HOD to assign your class.</p>
        </div>
      </div>
    )
  }

  if (!hasTimetable) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-800">My Timetable</h2>
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">⏳</div>
          <p className="font-semibold text-gray-600">Timetable not assigned yet</p>
          <p className="text-gray-400 text-sm mt-2">Your HOD will publish the timetable soon.</p>
          <div className="mt-4 bg-indigo-50 rounded-xl px-4 py-3 inline-block">
            <p className="text-xs text-indigo-600 font-medium">Class: <span className="font-bold">{myClass}</span></p>
            <p className="text-xs text-indigo-600 font-medium mt-0.5">Department: <span className="font-bold">{myDept}</span></p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Timetable</h2>
        <p className="text-gray-500 text-sm mt-1">{myClass} • {myDept}</p>
      </div>

      {/* Day tabs */}
      <div className="bg-white rounded-2xl shadow-sm p-3">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {DAYS.map(day => {
            const slots  = getDaySlots(day)
            const isToday = day === today
            const hasData = slots.length > 0
            return (
              <button key={day} onClick={() => setActiveDay(day)}
                className={`py-2.5 rounded-xl text-xs font-semibold transition-all relative ${
                  activeDay === day
                    ? 'bg-indigo-600 text-white shadow-md'
                    : isToday
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {day.slice(0,3)}
                {isToday && activeDay !== day && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></span>
                )}
                {!hasData && <span className="block text-xs opacity-50 mt-0.5">—</span>}
              </button>
            )
          })}
        </div>
      </div>

      {/* Day header */}
      <div className={`rounded-2xl p-4 ${activeDay === today ? 'bg-gradient-to-r from-indigo-600 to-purple-700 text-white' : 'bg-gray-800 text-white'}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-white text-opacity-70 uppercase tracking-widest font-semibold">
              {activeDay === today ? "TODAY'S SCHEDULE" : "SCHEDULE"}
            </p>
            <h3 className="text-2xl font-black mt-0.5">{activeDay.toUpperCase()}</h3>
          </div>
          <div className="text-right">
            <p className="text-white text-opacity-70 text-xs">Total Classes</p>
            <p className="text-3xl font-black">{activeSlots.filter(s => s.type === 'Lecture' || s.type === 'Lab' || s.type === 'Tutorial').length}</p>
          </div>
        </div>
      </div>

      {/* Slots */}
      {activeSlots.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-semibold text-gray-600">No classes on {activeDay}</p>
          <p className="text-gray-400 text-sm mt-1">Enjoy your day off!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeSlots.map((slot, i) => {
            const style = typeColor[slot.type] || typeColor.Lecture
            const isBreak = slot.type === 'Lunch' || slot.type === 'Break' || slot.type === 'Free'
            return (
              <div key={i} className={`rounded-2xl border-2 ${style.border} ${style.bg} overflow-hidden shadow-sm`}>
                {/* Time bar */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
                  <span className="text-base font-black text-gray-800">
                    {fmt12(slot.startTime)}{slot.endTime ? ` - ${fmt12(slot.endTime)}` : ''}
                  </span>
                  <span className={`text-xs font-black px-3 py-1 rounded-full tracking-wide ${style.badge}`}>
                    {style.label}
                  </span>
                </div>

                {/* Content */}
                {isBreak ? (
                  <div className="px-4 py-3 text-center">
                    <p className="font-bold text-gray-500 text-sm">{slot.subject || style.label}</p>
                  </div>
                ) : (
                  <div className="px-4 py-3 space-y-1.5">
                    {slot.subject && (
                      <div className="flex items-start gap-2">
                        <span className={`text-xs font-black px-2 py-0.5 rounded ${style.badge} shrink-0 mt-0.5`}>
                          {slot.subject}
                        </span>
                      </div>
                    )}
                    {slot.subjectCode && (
                      <p className="text-xs text-gray-500">
                        <span className="font-semibold text-gray-600">Subject Code:</span> {slot.subjectCode}
                      </p>
                    )}
                    {slot.faculty && (
                      <p className="text-xs text-gray-500">
                        <span className="font-semibold text-gray-600">Faculty:</span> {slot.faculty}
                      </p>
                    )}
                    {slot.facultyCode && (
                      <p className="text-xs text-gray-500">
                        <span className="font-semibold text-gray-600">Faculty Code:</span> {slot.facultyCode}
                      </p>
                    )}
                    {slot.room && (
                      <p className="text-xs text-gray-500">
                        <span className="font-semibold text-gray-600">Location/Room:</span> {slot.room}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
