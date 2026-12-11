import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const features = [
    { icon: '✅', title: 'Smart Attendance', desc: 'Mark Present, Absent or Leave with one click for any class or subject.', color: 'bg-green-50 border-green-100 text-green-600' },
    { icon: '📊', title: 'Detailed Reports', desc: 'Daily, monthly and student-wise analytics with visual progress bars.', color: 'bg-blue-50 border-blue-100 text-blue-600' },
    { icon: '📝', title: 'Leave Management', desc: 'Apply for leave, track approval status and manage all requests.', color: 'bg-purple-50 border-purple-100 text-purple-600' },
    { icon: '🔔', title: 'Notifications', desc: 'Real-time alerts for low attendance, leave approvals and announcements.', color: 'bg-yellow-50 border-yellow-100 text-yellow-600' },
    { icon: '📤', title: 'Export Reports', desc: 'Download attendance reports in CSV format for records and analysis.', color: 'bg-red-50 border-red-100 text-red-600' },
    { icon: '🔍', title: 'Search & Filter', desc: 'Quickly find students, filter by class, date, subject and status.', color: 'bg-cyan-50 border-cyan-100 text-cyan-600' },
  ]

  const stats = [
    { label: 'Students', value: '500+', icon: '👨‍🎓' },
    { label: 'Teachers', value: '50+', icon: '👨‍🏫' },
    { label: 'Classes', value: '20+', icon: '🏫' },
    { label: 'Subjects', value: '30+', icon: '📚' },
  ]

  const roles = [
    {
      title: 'Admin',
      icon: '👑',
      desc: 'Full system access — manage students, teachers, classes, subjects, attendance and generate all reports.',
      features: ['Student & Teacher Management', 'Class & Subject Setup', 'Attendance Overview', 'All Reports & Exports'],
      gradient: 'from-violet-600 to-purple-700',
      border: 'border-purple-200',
      badge: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Teacher',
      icon: '👨‍🏫',
      desc: 'Mark attendance for your classes, manage leave requests and view student attendance reports.',
      features: ['Mark Daily Attendance', 'View Class Reports', 'Approve/Reject Leaves', 'Student Management'],
      gradient: 'from-blue-600 to-cyan-600',
      border: 'border-blue-200',
      badge: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Student',
      icon: '👨‍🎓',
      desc: 'Check your attendance, apply for leaves and get notified about attendance alerts and updates.',
      features: ['View My Attendance', 'Apply for Leave', 'Track Leave Status', 'Notifications'],
      gradient: 'from-emerald-600 to-teal-600',
      border: 'border-emerald-200',
      badge: 'bg-emerald-100 text-emerald-700',
    },
  ]

  const steps = [
    { step: '01', title: 'Login to Your Account', desc: 'Select your role and sign in with your credentials.' },
    { step: '02', title: 'Navigate Your Dashboard', desc: 'See all your stats, quick actions and recent activity at a glance.' },
    { step: '03', title: 'Mark or Check Attendance', desc: 'Teachers mark attendance; students and admins view reports.' },
    { step: '04', title: 'Export & Share Reports', desc: 'Download reports in CSV format for records and sharing.' },
  ]

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xl ${scrolled ? 'bg-indigo-100' : 'bg-white bg-opacity-20'}`}>
              📐
            </div>
            <div>
              <h1 className={`text-sm font-bold leading-tight ${scrolled ? 'text-gray-900' : 'text-white'}`}>Virendra Swaroop</h1>
              <p className={`text-xs leading-tight mt-0.5 ${scrolled ? 'text-gray-400' : 'text-indigo-200'}`}>Institute of Technology</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="#features" className={`hidden md:block text-sm font-medium transition-colors ${scrolled ? 'text-gray-600 hover:text-indigo-600' : 'text-white text-opacity-80 hover:text-opacity-100'}`}>
              Features
            </a>
            <a href="#roles" className={`hidden md:block text-sm font-medium transition-colors ${scrolled ? 'text-gray-600 hover:text-indigo-600' : 'text-white text-opacity-80 hover:text-opacity-100'}`}>
              Roles
            </a>
            <Link
              to="/login"
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${scrolled ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-indigo-900 hover:bg-opacity-90'}`}
            >
              Sign In →
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-900 pt-32 pb-24 px-6 relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-purple-500 opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-indigo-400 opacity-10 rounded-full blur-3xl"></div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white bg-opacity-10 backdrop-blur border border-white border-opacity-20 text-indigo-200 text-sm px-4 py-2 rounded-full mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Trusted by 500+ students across 20+ classes
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4 leading-[1.1] tracking-tight">
            Virendra Swaroop<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">Institute of Technology</span>
          </h1>
          <p className="text-indigo-300 text-lg mb-3 font-medium tracking-wide uppercase">Attendance Management System</p>

          <p className="text-indigo-300 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            One platform for admins, teachers and students. Track attendance, manage leaves and export reports — all in one place.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              to="/login"
              className="bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 px-8 py-4 rounded-2xl font-bold text-base hover:shadow-2xl hover:scale-105 transition-all"
            >
              Get Started Free →
            </Link>
            <a
              href="#features"
              className="border-2 border-white border-opacity-30 text-white px-8 py-4 rounded-2xl font-semibold text-base hover:bg-white hover:bg-opacity-10 transition-all"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Stats Row */}
        <div className="max-w-3xl mx-auto mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
          {stats.map((s, i) => (
            <div key={i} className="bg-white bg-opacity-10 backdrop-blur-sm border border-white border-opacity-10 rounded-2xl p-5 text-center">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-indigo-300 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div id="features" className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="bg-indigo-100 text-indigo-600 text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wide">Features</span>
            <h2 className="text-4xl font-black text-gray-900 mt-4 mb-3">Everything You Need</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">All tools to manage school attendance in one complete platform.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className={`border-2 ${f.color} rounded-3xl p-7 hover:shadow-lg transition-all group`}>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-5 border-2 ${f.color} bg-white`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="bg-green-100 text-green-600 text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wide">How It Works</span>
            <h2 className="text-4xl font-black text-gray-900 mt-4 mb-3">Up & Running in Minutes</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative">
                <div className="bg-gray-50 rounded-3xl p-6">
                  <div className="text-4xl font-black text-indigo-100 mb-4">{s.step}</div>
                  <h3 className="font-bold text-gray-900 mb-2">{s.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 text-gray-300 text-xl z-10">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role Cards */}
      <div id="roles" className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="bg-purple-100 text-purple-600 text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wide">Access Levels</span>
            <h2 className="text-4xl font-black text-gray-900 mt-4 mb-3">Built for Every Role</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Different dashboards and permissions for admins, teachers and students.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roles.map((r, i) => (
              <div key={i} className={`bg-white border-2 ${r.border} rounded-3xl overflow-hidden hover:shadow-xl transition-all group`}>
                <div className={`bg-gradient-to-br ${r.gradient} p-8`}>
                  <div className="text-6xl mb-4">{r.icon}</div>
                  <h3 className="text-2xl font-black text-white">{r.title}</h3>
                  <p className="text-white text-opacity-80 text-sm mt-2 leading-relaxed">{r.desc}</p>
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">What you can do</p>
                  <ul className="space-y-2">
                    {r.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2.5 text-sm text-gray-700">
                        <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold flex-shrink-0">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/login"
                    className={`mt-6 block text-center bg-gradient-to-r ${r.gradient} text-white py-3 rounded-2xl font-bold text-sm hover:shadow-lg hover:scale-105 transition-all`}
                  >
                    Login as {r.title} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-24 px-6 bg-gradient-to-br from-indigo-950 to-purple-900">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Ready to Get Started?</h2>
          <p className="text-indigo-200 text-lg mb-2 font-semibold">Virendra Swaroop Institute of Technology</p>
          <p className="text-indigo-300 text-lg mb-10">Join Virendra Swaroop Institute of Technology's attendance system and streamline your school management today.</p>
          <Link
            to="/login"
            className="inline-block bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 px-10 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all"
          >
            Sign In Now →
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-950 text-gray-500 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📐</span>
            <div>
              <p className="text-white font-bold text-sm leading-tight">Virendra Swaroop</p>
              <p className="text-xs text-gray-400 leading-tight">Institute of Technology</p>
            </div>
          </div>
          <p className="text-sm">© 2026 Virendra Swaroop Institute of Technology. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
