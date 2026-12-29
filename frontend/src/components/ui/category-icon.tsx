import { cn } from '@/lib/cn'
import { resolveCategoryIcon } from '@/lib/category-icon'
import { findCategoryColorByHex } from '@/theme/category-colors'

const FALLBACK_ICON_CLASS_NAME = 'bg-gray-200 text-gray-500'

type CategoryIconProps = {
  icon: string
  color: string
  className?: string
}

export function CategoryIcon({ icon, color, className }: CategoryIconProps) {
  const Icon = resolveCategoryIcon(icon)
  const colorClassName =
    findCategoryColorByHex(color)?.iconClassName ?? FALLBACK_ICON_CLASS_NAME

  return (
    <span
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-lg',
        colorClassName,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </span>
  )
}
