import { useQuery } from '@apollo/client/react'
import { Plus, Tags } from 'lucide-react'
import { useState } from 'react'
import { CategoryDialog } from '@/components/categories/category-dialog'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import type { CategoryFields } from '@/graphql/fragments/category'
import { LIST_CATEGORIES_QUERY } from '@/graphql/queries/list-categories'
import { CategoriesLoadError } from '@/pages/categories/categories-load-error'
import { CategoriesSkeleton } from '@/pages/categories/categories-skeleton'
import { CategoryCard } from '@/pages/categories/category-card'
import { CategorySummaryCards } from '@/pages/categories/category-summary-cards'
import { DeleteCategoryDialog } from '@/pages/categories/delete-category-dialog'

const EMPTY_LIST_TITLE = 'Nenhuma categoria ainda'
const EMPTY_LIST_DESCRIPTION =
  'Crie categorias para organizar suas transações.'

export function CategoriesPage() {
  const [isRetrying, setIsRetrying] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryFields | null>(
    null,
  )
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryFields | null>(
    null,
  )
  const { data, loading, error, refetch } = useQuery(LIST_CATEGORIES_QUERY)

  const categories = data?.listCategories ?? []
  const isInitialLoading = (loading || isRetrying) && !data
  const hasLoadError = Boolean(error && !data)
  const hasCategories = categories.length > 0

  function openCreateDialog() {
    setEditingCategory(null)
    setIsCategoryDialogOpen(true)
  }

  function openEditDialog(category: CategoryFields) {
    setEditingCategory(category)
    setIsCategoryDialogOpen(true)
  }

  function handleCategoryDialogChange(open: boolean) {
    setIsCategoryDialogOpen(open)

    if (!open) {
      setEditingCategory(null)
    }
  }

  async function retryCategories() {
    setIsRetrying(true)

    try {
      await refetch()
    } finally {
      setIsRetrying(false)
    }
  }

  if (isInitialLoading) {
    return <CategoriesSkeleton />
  }

  if (hasLoadError) {
    return <CategoriesLoadError onRetry={() => void retryCategories()} />
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-gray-800">Categorias</h1>
          <p className="text-sm text-gray-600">
            Organize suas transações por categorias
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus aria-hidden="true" />
          Nova categoria
        </Button>
      </div>

      <CategorySummaryCards categories={categories} />

      {hasCategories ? (
        <section
          aria-label="Lista de categorias"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onEdit={openEditDialog}
              onDelete={setCategoryToDelete}
            />
          ))}
        </section>
      ) : (
        <section className="rounded-xl border border-gray-200 bg-white">
          <EmptyState
            icon={Tags}
            title={EMPTY_LIST_TITLE}
            description={EMPTY_LIST_DESCRIPTION}
            action={
              <Button size="sm" onClick={openCreateDialog}>
                <Plus aria-hidden="true" />
                Nova categoria
              </Button>
            }
          />
        </section>
      )}

      <CategoryDialog
        open={isCategoryDialogOpen}
        onOpenChange={handleCategoryDialogChange}
        category={editingCategory}
      />
      <DeleteCategoryDialog
        category={categoryToDelete}
        onOpenChange={(open) => {
          if (!open) {
            setCategoryToDelete(null)
          }
        }}
      />
    </div>
  )
}
