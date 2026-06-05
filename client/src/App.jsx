import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import AppLayout from './layouts/AppLayout.jsx'
import AuthLayout from './layouts/AuthLayout.jsx'
import LoadingScreen from './components/ui/LoadingScreen.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './hooks/useAuth.js'

const LandingPage     = lazy(() => import('./pages/LandingPage.jsx'))
const LoginPage       = lazy(() => import('./pages/LoginPage.jsx'))
const RegisterPage    = lazy(() => import('./pages/RegisterPage.jsx'))
const DashboardPage   = lazy(() => import('./pages/DashboardPage.jsx'))
const TransactionsPage = lazy(() => import('./pages/TransactionsPage.jsx'))
const AnalyticsPage   = lazy(() => import('./pages/AnalyticsPage.jsx'))
const BudgetPage      = lazy(() => import('./pages/BudgetPage.jsx'))
const GoalsPage       = lazy(() => import('./pages/GoalsPage.jsx'))
const ReportsPage     = lazy(() => import('./pages/ReportsPage.jsx'))
const RemindersPage   = lazy(() => import('./pages/RemindersPage.jsx'))
const OCRScannerPage  = lazy(() => import('./pages/OCRScannerPage.jsx'))
const SettingsPage    = lazy(() => import('./pages/SettingsPage.jsx'))
const TelegramPage    = lazy(() => import('./pages/TelegramPage.jsx'))

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user)   return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (user)    return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login"    element={<PublicRoute><AuthLayout><LoginPage /></AuthLayout></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><AuthLayout><RegisterPage /></AuthLayout></PublicRoute>} />

        {/* Protected */}
        <Route path="/dashboard"   element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute><AppLayout><TransactionsPage /></AppLayout></ProtectedRoute>} />
        <Route path="/analytics"   element={<ProtectedRoute><AppLayout><AnalyticsPage /></AppLayout></ProtectedRoute>} />
        <Route path="/budget"      element={<ProtectedRoute><AppLayout><BudgetPage /></AppLayout></ProtectedRoute>} />
        <Route path="/goals"       element={<ProtectedRoute><AppLayout><GoalsPage /></AppLayout></ProtectedRoute>} />
        <Route path="/reports"     element={<ProtectedRoute><AppLayout><ReportsPage /></AppLayout></ProtectedRoute>} />
        <Route path="/reminders"   element={<ProtectedRoute><AppLayout><RemindersPage /></AppLayout></ProtectedRoute>} />
        <Route path="/ocr"         element={<ProtectedRoute><AppLayout><OCRScannerPage /></AppLayout></ProtectedRoute>} />
        <Route path="/telegram"    element={<ProtectedRoute><AppLayout><TelegramPage /></AppLayout></ProtectedRoute>} />
        <Route path="/settings"    element={<ProtectedRoute><AppLayout><SettingsPage /></AppLayout></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
