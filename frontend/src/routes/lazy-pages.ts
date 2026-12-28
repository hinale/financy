import { lazy } from 'react'

export const LoginPage = lazy(() =>
  import('@/pages/login').then((module) => ({ default: module.LoginPage })),
)

export const RegisterPage = lazy(() =>
  import('@/pages/register').then((module) => ({ default: module.RegisterPage })),
)

export const DashboardPage = lazy(() =>
  import('@/pages/dashboard').then((module) => ({ default: module.DashboardPage })),
)

export const TransactionsPage = lazy(() =>
  import('@/pages/transactions').then((module) => ({ default: module.TransactionsPage })),
)

export const CategoriesPage = lazy(() =>
  import('@/pages/categories').then((module) => ({ default: module.CategoriesPage })),
)

export const ProfilePage = lazy(() =>
  import('@/pages/profile').then((module) => ({ default: module.ProfilePage })),
)

export const StyleGuidePage = import.meta.env.DEV
  ? lazy(() =>
      import('@/pages/style-guide').then((module) => ({ default: module.StyleGuidePage })),
    )
  : null
