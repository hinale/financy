import { describe, expect, it } from 'vitest'
import type { CategoryFields } from '@/graphql/fragments/category'
import {
  getMostUsedCategory,
  getTotalTransactions,
} from '@/pages/categories/category-totals'

const FOOD_CATEGORY: CategoryFields = {
  id: 'cat-food',
  name: 'Alimentação',
  description: 'Restaurantes e delivery',
  icon: 'utensils',
  color: '#EA580C',
  itemsCount: 6,
}

const WORK_CATEGORY: CategoryFields = {
  id: 'cat-work',
  name: 'Trabalho',
  description: null,
  icon: 'briefcase',
  color: '#2563EB',
  itemsCount: 9,
}

const EMPTY_CATEGORY: CategoryFields = {
  id: 'cat-empty',
  name: 'Viagem',
  description: null,
  icon: 'plane',
  color: '#9333EA',
  itemsCount: 0,
}

describe('getTotalTransactions', () => {
  it('sums the itemsCount of every category', () => {
    expect(getTotalTransactions([FOOD_CATEGORY, WORK_CATEGORY])).toBe(15)
  })
})

describe('getMostUsedCategory', () => {
  it('returns the category with the highest itemsCount', () => {
    expect(getMostUsedCategory([FOOD_CATEGORY, WORK_CATEGORY])).toEqual(
      WORK_CATEGORY,
    )
  })

  it('returns null when there is no category with transactions', () => {
    expect(getMostUsedCategory([])).toBeNull()
    expect(getMostUsedCategory([EMPTY_CATEGORY])).toBeNull()
  })
})
