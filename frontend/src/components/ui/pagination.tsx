import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

const MAX_VISIBLE_PAGES = 5
const FIRST_PAGE = 1

type PaginationProps = {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

type PaginationButtonProps = {
  label: string
  isActive?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

export function getVisiblePages(currentPage: number, totalPages: number): number[] {
  const visibleCount = Math.min(MAX_VISIBLE_PAGES, totalPages)
  const halfWindow = Math.floor(visibleCount / 2)
  const lastPossibleStart = totalPages - visibleCount + FIRST_PAGE
  const startPage = Math.min(
    Math.max(currentPage - halfWindow, FIRST_PAGE),
    lastPossibleStart,
  )

  return Array.from({ length: visibleCount }, (_, index) => startPage + index)
}

function PaginationButton({
  label,
  isActive = false,
  disabled = false,
  onClick,
  children,
}: PaginationButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex size-8 items-center justify-center rounded-lg border text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
        isActive
          ? 'border-brand-base bg-brand-base text-white'
          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-200',
      )}
    >
      {children}
    </button>
  )
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= FIRST_PAGE) {
    return null
  }

  const visiblePages = getVisiblePages(currentPage, totalPages)
  const isFirstPage = currentPage <= FIRST_PAGE
  const isLastPage = currentPage >= totalPages

  return (
    <nav aria-label="Paginação" className={cn('flex items-center gap-2', className)}>
      <PaginationButton
        label="Página anterior"
        disabled={isFirstPage}
        onClick={() => onPageChange(currentPage - 1)}
      >
        <ChevronLeft aria-hidden="true" />
      </PaginationButton>

      {visiblePages.map((page) => (
        <PaginationButton
          key={page}
          label={`Página ${page}`}
          isActive={page === currentPage}
          onClick={() => onPageChange(page)}
        >
          {page}
        </PaginationButton>
      ))}

      <PaginationButton
        label="Próxima página"
        disabled={isLastPage}
        onClick={() => onPageChange(currentPage + 1)}
      >
        <ChevronRight aria-hidden="true" />
      </PaginationButton>
    </nav>
  )
}
