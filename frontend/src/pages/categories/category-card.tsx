import { Pencil, Trash2 } from 'lucide-react'
import { IconButton } from '@/components/ui/button'
import { CategoryIcon } from '@/components/ui/category-icon'
import { Tag } from '@/components/ui/tag'
import type { CategoryFields } from '@/graphql/fragments/category'
import { formatItemsCount } from '@/pages/categories/format-items-count'

type CategoryCardProps = {
  category: CategoryFields
  onEdit: (category: CategoryFields) => void
  onDelete: (category: CategoryFields) => void
}

export function CategoryCard({ category, onEdit, onDelete }: CategoryCardProps) {
  const hasDescription = Boolean(category.description)

  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <CategoryIcon icon={category.icon} color={category.color} />
        <div className="flex items-center gap-2">
          <IconButton
            tone="danger"
            label={`Excluir ${category.name}`}
            onClick={() => onDelete(category)}
          >
            <Trash2 aria-hidden="true" />
          </IconButton>
          <IconButton
            label={`Editar ${category.name}`}
            onClick={() => onEdit(category)}
          >
            <Pencil aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      <div className="flex min-h-12 flex-col gap-1">
        <h2 className="text-base font-semibold text-gray-800">{category.name}</h2>
        {hasDescription && (
          <p className="text-sm text-gray-500">{category.description}</p>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3">
        <Tag color={category.color}>{category.name}</Tag>
        <span className="text-sm text-gray-500">
          {formatItemsCount(category.itemsCount)}
        </span>
      </div>
    </article>
  )
}
