import React from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/AdminDashboard'
import StudentManagement from './pages/StudentManagement'
import TeacherManagement from './pages/TeacherManagement'
import FeeManagement from './pages/FeeManagement'
import StudentFee from './pages/StudentFee'
import NoticeBoard from './pages/NoticeBoard'
import StudentNotices from './pages/StudentNotices'
import TimetableManager from './pages/TimetableManager'
import StudentTimetable from './pages/StudentTimetable'
import TeacherAssignments from './pages/TeacherAssignments'
import StudentAssignments from './pages/StudentAssignments'
import HODManagement from './pages/HODManagement'
import HODDashboard from './pages/HODDashboard'
import ClassManagement from './pages/ClassManagement'
import SubjectManagement from './pages/SubjectManagement'
import AttendanceMarking from './pages/AttendanceMarking'
import AttendanceReports from './pages/AttendanceReports'
import StudentDashboard from './pages/StudentDashboard'
import LeaveManagement from './pages/LeaveManagement'
import Notifications from './pages/Notifications'
import ProfileSettings from './pages/ProfileSettings'
import Layout from './components/Layout'

function ProtectedRoute({ children, roles }) {
  const { currentUser } = useApp()
  if (!currentUser) return <Navigate to="/login" replace />
  if (roles && !roles.includes(currentUser.role)) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { currentUser } = useApp()

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={currentUser ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Layout>
            {currentUser?.role === 'student'
              ? <StudentDashboard />
              : currentUser?.role === 'hod'
              ? <HODDashboard />
              : <AdminDashboard />}
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/students" element={
        <ProtectedRoute roles={['admin', 'teacher']}>
          <Layout><StudentManagement /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/teachers" element={
        <ProtectedRoute roles={['admin']}>
          <Layout><TeacherManagement /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/hods" element={
        <ProtectedRoute roles={['admin']}>
          <Layout><HODManagement /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/fees" element={
        <ProtectedRoute roles={['admin']}>
          <Layout><FeeManagement /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/notices" element={
        <ProtectedRoute roles={['admin']}>
          <Layout><NoticeBoard /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/my-fee" element={
        <ProtectedRoute roles={['student']}>
          <Layout><StudentFee /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/my-notices" element={
        <ProtectedRoute roles={['student','teacher','hod']}>
          <Layout><StudentNotices /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/timetable" element={
        <ProtectedRoute roles={['hod']}>
          <Layout><TimetableManager /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/my-timetable" element={
        <ProtectedRoute roles={['student']}>
          <Layout><StudentTimetable /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/assignments" element={
        <ProtectedRoute roles={['teacher','hod']}>
          <Layout><TeacherAssignments /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/my-assignments" element={
        <ProtectedRoute roles={['student']}>
          <Layout><StudentAssignments /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/classes" element={
        <ProtectedRoute roles={['admin']}>
          <Layout><ClassManagement /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/subjects" element={
        <ProtectedRoute roles={['admin', 'teacher']}>
          <Layout><SubjectManagement /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/attendance" element={
        <ProtectedRoute roles={['admin', 'teacher']}>
          <Layout><AttendanceMarking /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute>
          <Layout><AttendanceReports /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/leaves" element={
        <ProtectedRoute>
          <Layout><LeaveManagement /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute>
          <Layout><Notifications /></Layout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Layout><ProfileSettings /></Layout>
        </ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  )
}
