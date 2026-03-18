// ============================================================
// src/App.jsx — Upgraded with Landing Page + Auth System
// ============================================================

import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// ---- Auth system ----
import { AuthProvider, useAuth } from './context/AuthContext'

// ---- New pages ----
import LandingPage  from './pages/LandingPage'
import LoginPage    from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AuthCallback from './pages/AuthCallback'

// ---- Existing app pages ----
import DashboardPage  from './pages/DashboardPage'
import BoardPage      from './pages/BoardPage'
import TeamPage       from './pages/TeamPage'
import ChatPage       from './pages/ChatPage'
import DocumentsPage  from './pages/DocumentsPage'
import AnalyticsPage  from './pages/AnalyticsPage'
import AIInboxPage    from './pages/AIInboxPage'

// ---- Shared layout ----
import AppLayout from './components/layout/AppLayout'

// ---- Global state ----
import { AppProvider } from './context/AppContext'

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: '#07070f',
      }}>
        <div style={{
          width: 36, height: 36,
          border: '2px solid rgba(108,99,255,0.3)',
          borderTop: '2px solid #6c63ff',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Toaster
            position="bottom-center"
            toastOptions={{
              style: {
                background: '#1a1a26',
                color: '#f0f0f8',
                border: '1px solid rgba(255,255,255,0.1)',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '13px',
              },
            }}
          />

          <Routes>
            {/* ---- Public routes ---- */}
            <Route path="/"              element={<LandingPage />} />
            <Route path="/login"         element={<LoginPage />} />
            <Route path="/register"      element={<RegisterPage />} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/* ---- Protected app routes ---- */}
            <Route path="/dashboard" element={
              <ProtectedRoute><AppLayout /></ProtectedRoute>
            }>
              <Route index element={<DashboardPage />} />
            </Route>

            <Route path="/" element={
              <ProtectedRoute><AppLayout /></ProtectedRoute>
            }>
              <Route path="board"      element={<BoardPage />} />
              <Route path="team"       element={<TeamPage />} />
              <Route path="chat"       element={<ChatPage />} />
              <Route path="documents"  element={<DocumentsPage />} />
              <Route path="analytics"  element={<AnalyticsPage />} />
              <Route path="ai-inbox"   element={<AIInboxPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  )
}
