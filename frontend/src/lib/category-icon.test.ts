import { Briefcase, CircleHelp, Utensils, Wallet } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CATEGORY_ICON_NAME,
  resolveCategoryIcon,
  resolveCategoryIconName,
} from '@/lib/category-icon'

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

describe('resolveCategoryIconName', () => {
  it('normalizes a known icon name to the picker value', () => {
    expect(resolveCategoryIconName('Utensils')).toBe('utensils')
    expect(resolveCategoryIconName('circle-dollar-sign')).toBe('circledollarsign')
  })

  it('falls back to the default picker icon when the name is unknown', () => {
    expect(resolveCategoryIconName('unknown-icon')).toBe(
      DEFAULT_CATEGORY_ICON_NAME,
    )
    expect(resolveCategoryIcon(DEFAULT_CATEGORY_ICON_NAME)).toBe(Briefcase)
  })
})
