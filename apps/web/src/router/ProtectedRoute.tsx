import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/store'

export function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => !!s.accessToken)
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}
