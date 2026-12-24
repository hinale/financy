import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { CATEGORY_COLORS, type CategoryColorName } from '@/theme/category-colors'

const NEUTRAL_TAG_CLASS_NAME = 'bg-gray-200 text-gray-700'

type TagProps = {
  color?: CategoryColorName
  children: ReactNode
  className?: string
}

function resolveTagClassName(color?: CategoryColorName): string {
  const categoryColor = CATEGORY_COLORS.find((entry) => entry.name === color)

  return categoryColor?.tagClassName ?? NEUTRAL_TAG_CLASS_NAME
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
