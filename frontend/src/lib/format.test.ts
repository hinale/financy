import { describe, expect, it } from 'vitest'
import {
  formatCurrencyFromCents,
  formatCurrencyInputFromCents,
  formatDateInputMask,
  formatPeriodLabel,
  formatShortDate,
  formatSignedCurrencyFromCents,
  isValidBrazilianDate,
  listRecentPeriods,
  parseCurrencyInputToCents,
  parsePeriodFilterValue,
  toDateInputValue,
  toPeriodFilterValue,
  toTransactionIsoDate,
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

describe('parseCurrencyInputToCents', () => {
  it('reads only the digits from a Brazilian currency mask', () => {
    expect(parseCurrencyInputToCents('R$ 1.200,50')).toBe(120050)
  })

  it('returns zero when the input has no digits', () => {
    expect(parseCurrencyInputToCents('R$')).toBe(0)
  })
})

describe('formatCurrencyInputFromCents', () => {
  it('formats the amount field as Brazilian reais', () => {
    expect(normalizeSpaces(formatCurrencyInputFromCents(0))).toBe('R$ 0,00')
  })
})

describe('formatDateInputMask', () => {
  it('inserts slashes while the user types digits', () => {
    expect(formatDateInputMask('15122026')).toBe('15/12/2026')
  })
})

describe('isValidBrazilianDate', () => {
  it('accepts a real calendar day in dd/mm/yyyy', () => {
    expect(isValidBrazilianDate('15/12/2026')).toBe(true)
  })

  it('rejects an impossible calendar day', () => {
    expect(isValidBrazilianDate('31/02/2026')).toBe(false)
  })
})

describe('toDateInputValue', () => {
  it('keeps the Sao Paulo calendar day for the date input', () => {
    expect(toDateInputValue('2026-12-01T12:00:00.000Z')).toBe('01/12/2026')
  })
})

describe('toTransactionIsoDate', () => {
  it('stores the selected day at noon in Sao Paulo', () => {
    expect(toTransactionIsoDate('01/12/2026')).toBe('2026-12-01T15:00:00.000Z')
  })
})

describe('formatPeriodLabel', () => {
  it('formats month and year for the period filter', () => {
    expect(formatPeriodLabel({ month: 11, year: 2025 })).toBe('Novembro / 2025')
  })
})

describe('period filter value', () => {
  it('serializes and parses a year-month value', () => {
    expect(toPeriodFilterValue({ month: 12, year: 2026 })).toBe('2026-12')
    expect(parsePeriodFilterValue('2026-12')).toEqual({ month: 12, year: 2026 })
  })

  it('rejects a month outside the calendar range', () => {
    expect(parsePeriodFilterValue('2026-00')).toBeNull()
    expect(parsePeriodFilterValue('2026-13')).toBeNull()
  })
})

describe('listRecentPeriods', () => {
  it('starts from the Sao Paulo month of the reference date', () => {
    const periods = listRecentPeriods(new Date('2026-12-29T15:00:00.000Z'))

    expect(periods[0]).toEqual({ month: 12, year: 2026 })
    expect(periods[1]).toEqual({ month: 11, year: 2026 })
  })
})
