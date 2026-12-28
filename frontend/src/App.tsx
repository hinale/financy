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
import { ROUTE_PATH } from '@/routes/paths'
import { PublicOnlyRoute } from '@/routes/public-only-route'
import { RootRoute } from '@/routes/root-route'

export function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path={ROUTE_PATH.ROOT} element={<RootRoute />}>
          <Route index element={<DashboardPage />} />
          <Route path={ROUTE_PATH.TRANSACTIONS} element={<TransactionsPage />} />
          <Route path={ROUTE_PATH.CATEGORIES} element={<CategoriesPage />} />
          <Route path={ROUTE_PATH.PROFILE} element={<ProfilePage />} />
        </Route>

        <Route element={<PublicOnlyRoute />}>
          <Route path={ROUTE_PATH.REGISTER} element={<RegisterPage />} />
        </Route>

        {StyleGuidePage && (
          <Route path={ROUTE_PATH.STYLE_GUIDE} element={<StyleGuidePage />} />
        )}

        <Route path="*" element={<Navigate to={ROUTE_PATH.ROOT} replace />} />
      </Routes>
    </Suspense>
  )
}
