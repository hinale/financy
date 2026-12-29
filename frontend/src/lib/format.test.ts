import { describe, expect, it } from 'vitest'
import {
  formatCurrencyFromCents,
  formatShortDate,
  formatSignedCurrencyFromCents,
} from '@/lib/format'

function normalizeSpaces(value: string): string {
  return value.replace(/\u00a0/g, ' ')
}

describe('formatCurrencyFromCents', () => {
  it('formats cents as Brazilian reais', () => {
    expect(normalizeSpaces(formatCurrencyFromCents(425000))).toBe('R$ 4.250,00')
  })

  it('formats negative cents with a leading minus', () => {
    expect(normalizeSpaces(formatCurrencyFromCents(-8950))).toBe('-R$ 89,50')
  })
})

describe('formatSignedCurrencyFromCents', () => {
  it('prefixes income with a plus sign attached to the amount', () => {
    expect(normalizeSpaces(formatSignedCurrencyFromCents(425000, 'INCOME'))).toBe(
      '+R$ 4.250,00',
    )
  })

  it('prefixes expense with a minus sign attached to the amount', () => {
    expect(
      normalizeSpaces(formatSignedCurrencyFromCents(120000, 'EXPENSE')),
    ).toBe('-R$ 1.200,00')
  })
})

describe('formatShortDate', () => {
  it('formats the date in pt-BR with a four-digit year', () => {
    expect(formatShortDate('2026-12-10T12:00:00.000Z')).toBe('10/12/2026')
  })

  it('keeps the Sao Paulo calendar day when the instant is midnight UTC', () => {
    expect(formatShortDate('2026-12-01T00:00:00.000Z')).toBe('30/11/2026')
  })
})
