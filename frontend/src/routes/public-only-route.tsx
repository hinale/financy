import { Navigate, Outlet } from 'react-router-dom'
import { ROUTE_PATH } from '@/routes/paths'
import { selectIsAuthenticated, useAuthStore } from '@/stores/auth'

export function PublicOnlyRoute() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)

  if (isAuthenticated) {
    return <Navigate to={ROUTE_PATH.ROOT} replace />
  }

  return <Outlet />
}
