import { Navigate, useMatch } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { LoginPage } from '@/routes/lazy-pages'
import { selectIsAuthenticated, useAuthStore } from '@/stores/auth'

/**
 * Raiz da área autenticada. Com sessão, renderiza o layout e a rota filha.
 * Sem sessão, `/` mostra o login e qualquer rota privada volta para `/`.
 */
export function RootRoute() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  const isRootPath = useMatch({ path: '/', end: true }) !== null

  if (isAuthenticated) {
    return <AppLayout />
  }

  if (isRootPath) {
    return <LoginPage />
  }

  return <Navigate to="/" replace />
}
