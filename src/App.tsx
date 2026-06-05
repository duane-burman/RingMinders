// Root application component — defines all routes
import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { ProtectedRoute } from '@/components/shared/ProtectedRoute'
import { AppLayout } from '@/components/shared/AppLayout'
import { LoginPage } from '@/pages/LoginPage'

const queryClient = new QueryClient()

const DashboardPage = lazy(() => import('@/pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const UsersPage = lazy(() => import('@/pages/UsersPage').then((module) => ({ default: module.UsersPage })))
const UserDetailPage = lazy(() => import('@/pages/UserDetailPage').then((module) => ({ default: module.UserDetailPage })))
const UserNewPage = lazy(() => import('@/pages/UserNewPage').then((module) => ({ default: module.UserNewPage })))
const RemindersPage = lazy(() => import('@/pages/RemindersPage').then((module) => ({ default: module.RemindersPage })))
const ReminderNewPage = lazy(() => import('@/pages/ReminderNewPage').then((module) => ({ default: module.ReminderNewPage })))
const ReminderDetailPage = lazy(() => import('@/pages/ReminderDetailPage').then((module) => ({ default: module.ReminderDetailPage })))
const CallLogPage = lazy(() => import('@/pages/CallLogPage').then((module) => ({ default: module.CallLogPage })))
const ReportsPage = lazy(() => import('@/pages/ReportsPage').then((module) => ({ default: module.ReportsPage })))
const SchedulerHealthPage = lazy(() => import('@/pages/SchedulerHealthPage').then((module) => ({ default: module.SchedulerHealthPage })))
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((module) => ({ default: module.SettingsPage })))

function RouteFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-sm text-text-muted">
      Loading...
    </div>
  )
}

function AuthenticatedApp() {
  return (
    <ProtectedRoute>
      <AppLayout>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/users/new" element={<UserNewPage />} />
            <Route path="/users/:id" element={<UserDetailPage />} />
            <Route path="/reminders" element={<RemindersPage />} />
            <Route path="/reminders/new" element={<ReminderNewPage />} />
            <Route path="/reminders/:id" element={<ReminderDetailPage />} />
            <Route path="/call-log" element={<CallLogPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/reports/scheduler" element={<SchedulerHealthPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </AppLayout>
    </ProtectedRoute>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster richColors position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/*" element={<AuthenticatedApp />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
