import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { findCategoryColorByHex } from '@/theme/category-colors'

const NEUTRAL_TAG_CLASS_NAME = 'bg-gray-200 text-gray-700'

type TagProps = {
  /** Hex base da categoria, como salvo na API (ex.: `#2563EB`). */
  color?: string
  children: ReactNode
  className?: string
}

function resolveTagClassName(color?: string): string {
  if (!color) {
    return NEUTRAL_TAG_CLASS_NAME
  }

  return findCategoryColorByHex(color)?.tagClassName ?? NEUTRAL_TAG_CLASS_NAME
}

export function Tag({ color, children, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap',
        resolveTagClassName(color),
        className,
      )}
    >
      {children}
    </span>
  )
}
