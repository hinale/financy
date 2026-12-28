import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PageLoader } from '@/components/layout/page-loader'
import {
  CategoriesPage,
  DashboardPage,
  ProfilePage,
  RegisterPage,
  StyleGuidePage,
  TransactionsPage,
} from '@/routes/lazy-pages'
import { PublicOnlyRoute } from '@/routes/public-only-route'
import { RootRoute } from '@/routes/root-route'

export function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<RootRoute />}>
          <Route index element={<DashboardPage />} />
          <Route path="transacoes" element={<TransactionsPage />} />
          <Route path="categorias" element={<CategoriesPage />} />
          <Route path="perfil" element={<ProfilePage />} />
        </Route>

        <Route element={<PublicOnlyRoute />}>
          <Route path="/cadastro" element={<RegisterPage />} />
        </Route>

        {StyleGuidePage && <Route path="/style-guide" element={<StyleGuidePage />} />}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
