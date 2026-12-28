import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/logo'

type AuthLayoutProps = {
  title: string
  description: string
  children: ReactNode
}

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col items-center gap-8 px-4 py-12 sm:py-24">
      <Logo />
      <main className="flex w-full max-w-md flex-col gap-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-1 text-center">
          <h1 className="text-xl font-bold text-gray-800">{title}</h1>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
        {children}
      </main>
    </div>
  )
}

export function AuthDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-gray-500" aria-hidden="true">
      <span className="h-px flex-1 bg-gray-300" />
      ou
      <span className="h-px flex-1 bg-gray-300" />
    </div>
  )
}
