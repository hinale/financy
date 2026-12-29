import type { CategoryFields } from '@/graphql/fragments/category'

const EMPTY_ITEMS_COUNT = 0

export function getTotalTransactions(
  categories: readonly CategoryFields[],
): number {
  return categories.reduce(
    (total, category) => total + category.itemsCount,
    EMPTY_ITEMS_COUNT,
  )
}

export function getMostUsedCategory(
  categories: readonly CategoryFields[],
): CategoryFields | null {
  if (categories.length === 0) {
    return null
  }

  const mostUsedCategory = categories.reduce((currentMostUsed, category) => {
    if (category.itemsCount > currentMostUsed.itemsCount) {
      return category
    }

    return currentMostUsed
  })

  if (mostUsedCategory.itemsCount === EMPTY_ITEMS_COUNT) {
    return null
  }

  return mostUsedCategory
}
