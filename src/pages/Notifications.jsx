import React from 'react'
import { useApp } from '../context/AppContext'

export default function Notifications() {
  const { notifications, markNotificationRead } = useApp()

  const unread = notifications.filter(n => !n.read)
  const read = notifications.filter(n => n.read)

  const typeConfig = {
    warning: { icon: '⚠️', bg: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-100 text-yellow-700' },
    success: { icon: '✅', bg: 'bg-green-50 border-green-200', badge: 'bg-green-100 text-green-700' },
    info: { icon: 'ℹ️', bg: 'bg-blue-50 border-blue-200', badge: 'bg-blue-100 text-blue-700' },
    error: { icon: '❌', bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-700' },
  }

  const NotifCard = ({ n }) => {
    const cfg = typeConfig[n.type] || typeConfig.info
    return (
      <div className={`border rounded-2xl p-5 transition-all ${n.read ? 'bg-white border-gray-100' : cfg.bg}`}>
        <div className="flex items-start gap-4">
          <div className="text-2xl">{cfg.icon}</div>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-semibold text-gray-800 text-sm">{n.title}</h4>
                <p className="text-gray-600 text-sm mt-1">{n.message}</p>
                <p className="text-xs text-gray-400 mt-2">📅 {n.date}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${cfg.badge}`}>
                  {n.type}
                </span>
                {!n.read && (
                  <button
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg hover:bg-indigo-100 font-medium whitespace-nowrap"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          </div>
          {!n.read && (
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0 mt-1"></div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Notifications</h2>
          <p className="text-gray-500 text-sm">{unread.length} unread notifications</p>
        </div>
        {unread.length > 0 && (
          <button
            onClick={() => unread.forEach(n => markNotificationRead(n.id))}
            className="text-sm text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 font-medium"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Unread */}
      {unread.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            Unread ({unread.length})
          </h3>
          <div className="space-y-3">
            {unread.map(n => <NotifCard key={n.id} n={n} />)}
          </div>
        </div>
      )}

      {/* Read */}
      {read.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Read ({read.length})</h3>
          <div className="space-y-3">
            {read.map(n => <NotifCard key={n.id} n={n} />)}
          </div>
        </div>
      )}

      {notifications.length === 0 && (
        <div className="bg-white rounded-2xl p-16 shadow-sm text-center">
          <div className="text-6xl mb-4">🔔</div>
          <h3 className="text-lg font-semibold text-gray-700">No notifications yet</h3>
          <p className="text-gray-400 text-sm mt-2">You'll see attendance alerts and updates here</p>
        </div>
      )}
    </div>
  )
}
