import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import { ProtectedRoute } from '../components/auth'
import Login from '../pages/Login'
import Dashboard from '../pages/Dashboard'
import Tokens from '../pages/Tokens'
import MasterQuota from '../pages/Quotas/MasterQuota'
import TokenQuota from '../pages/Quotas/TokenQuota'
import RequestLogs from '../pages/Logs/RequestLogs'
import BillingOverview from '../pages/Billing/Overview'
import TokenBilling from '../pages/Billing/TokenBilling'
import Tutorial from '../pages/Tutorial'
import Profile from '../pages/Profile'
import Settings from '../pages/Settings'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Login Route (no layout, no protection) */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes (with layout and auth guard) */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tokens" element={<Tokens />} />

        {/* Quota Management Routes */}
        <Route path="/quotas/master" element={<MasterQuota />} />
        <Route path="/quotas/tokens" element={<TokenQuota />} />

        {/* Request Logs Routes */}
        <Route path="/logs/requests" element={<RequestLogs />} />

        {/* Billing Routes */}
        <Route path="/billing/overview" element={<BillingOverview />} />
        <Route path="/billing/details" element={<TokenBilling />} />

        {/* Tutorial Route */}
        <Route path="/tutorial" element={<Tutorial />} />

        {/* User Profile & Settings Routes */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
