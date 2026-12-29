import { Link, NavLink } from 'react-router-dom'
import { Logo } from '@/components/brand/logo'
import { cn } from '@/lib/cn'
import { getInitials } from '@/lib/initials'
import { ROUTE_PATH } from '@/routes/paths'

const NAVIGATION_LINKS = [
  { to: ROUTE_PATH.ROOT, label: 'Dashboard' },
  { to: ROUTE_PATH.TRANSACTIONS, label: 'Transações' },
  { to: ROUTE_PATH.CATEGORIES, label: 'Categorias' },
] as const

type HeaderProps = {
  userName: string
}

export function Header({ userName }: HeaderProps) {
  const initials = getInitials(userName)

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0">
        <Link to={ROUTE_PATH.ROOT} aria-label="Ir para o dashboard" className="shrink-0">
          <Logo />
        </Link>

        <nav
          aria-label="Principal"
          className="order-last flex w-full items-center justify-center gap-6 sm:order-none sm:w-auto"
        >
          {NAVIGATION_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                cn(
                  'text-sm text-gray-600 transition-colors hover:text-gray-800',
                  isActive && 'font-semibold text-brand-base hover:text-brand-base',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to={ROUTE_PATH.PROFILE}
          aria-label={`Perfil de ${userName}`}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-800"
        >
          {initials}
        </Link>
      </div>
    </header>
  )
}
