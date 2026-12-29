import { CircleHelp, Utensils, Wallet } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { resolveCategoryIcon } from '@/lib/category-icon'

describe('resolveCategoryIcon', () => {
  it('resolves a known icon name regardless of separators and case', () => {
    expect(resolveCategoryIcon('Utensils')).toBe(Utensils)
    expect(resolveCategoryIcon('circle-dollar-sign')).not.toBe(CircleHelp)
    expect(resolveCategoryIcon('wallet')).toBe(Wallet)
  })

  it('falls back when the icon name is unknown', () => {
    expect(resolveCategoryIcon('unknown-icon')).toBe(CircleHelp)
  })
})
