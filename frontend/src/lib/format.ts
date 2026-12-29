const CENTS_IN_REAL = 100
const BRAZILIAN_LOCALE = 'pt-BR'
const BRAZILIAN_CURRENCY = 'BRL'
const APPLICATION_TIME_ZONE = 'America/Sao_Paulo'
const APPLICATION_UTC_OFFSET = '-03:00'
const INCOME_SIGN = '+'
const DATE_INPUT_NOON_TIME = '12:00:00'
const PERIOD_MONTHS_TO_LIST = 24
const MONTH_INDEX_OFFSET = 1

const currencyFormatter = new Intl.NumberFormat(BRAZILIAN_LOCALE, {
  style: 'currency',
  currency: BRAZILIAN_CURRENCY,
})

const shortDateFormatter = new Intl.DateTimeFormat(BRAZILIAN_LOCALE, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: APPLICATION_TIME_ZONE,
})

const dateInputFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: APPLICATION_TIME_ZONE,
})

const periodLabelFormatter = new Intl.DateTimeFormat(BRAZILIAN_LOCALE, {
  month: 'long',
  year: 'numeric',
  timeZone: APPLICATION_TIME_ZONE,
})

const applicationYearMonthFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'numeric',
  timeZone: APPLICATION_TIME_ZONE,
})

export type TransactionAmountType = 'INCOME' | 'EXPENSE'

export function formatCurrencyFromCents(amountInCents: number): string {
  return currencyFormatter.format(amountInCents / CENTS_IN_REAL)
}

export function formatShortDate(isoDate: string): string {
  return shortDateFormatter.format(new Date(isoDate))
}

export function formatSignedCurrencyFromCents(
  amountInCents: number,
  type: TransactionAmountType,
): string {
  if (type === 'INCOME') {
    return `${INCOME_SIGN}${formatCurrencyFromCents(amountInCents)}`
  }

  return formatCurrencyFromCents(-Math.abs(amountInCents))
}

export function formatCurrencyInputFromCents(amountInCents: number): string {
  return formatCurrencyFromCents(Math.max(amountInCents, 0))
}

export function parseCurrencyInputToCents(value: string): number {
  const digits = value.replace(/\D/g, '')

  if (!digits) {
    return 0
  }

  return Number(digits)
}

export function toDateInputValue(isoDate: string): string {
  return dateInputFormatter.format(new Date(isoDate))
}

export function toTransactionIsoDate(dateInput: string): string {
  return new Date(
    `${dateInput}T${DATE_INPUT_NOON_TIME}${APPLICATION_UTC_OFFSET}`,
  ).toISOString()
}

export type YearMonthPeriod = {
  month: number
  year: number
}

export function formatPeriodLabel(period: YearMonthPeriod): string {
  const periodDate = new Date(
    Date.UTC(period.year, period.month - MONTH_INDEX_OFFSET, 1, 12),
  )
  const formattedLabel = periodLabelFormatter.format(periodDate)
  const [monthName, yearLabel] = formattedLabel.split(' de ')

  if (!monthName || !yearLabel) {
    return formattedLabel
  }

  const capitalizedMonth =
    monthName.charAt(0).toLocaleUpperCase(BRAZILIAN_LOCALE) + monthName.slice(1)

  return `${capitalizedMonth} / ${yearLabel}`
}

export function getApplicationYearMonth(date: Date = new Date()): YearMonthPeriod {
  const parts = applicationYearMonthFormatter.formatToParts(date)
  const yearPart = parts.find((part) => part.type === 'year')
  const monthPart = parts.find((part) => part.type === 'month')

  return {
    year: Number(yearPart?.value),
    month: Number(monthPart?.value),
  }
}

export function listRecentPeriods(
  referenceDate: Date = new Date(),
): YearMonthPeriod[] {
  const currentPeriod = getApplicationYearMonth(referenceDate)

  return Array.from({ length: PERIOD_MONTHS_TO_LIST }, (_, index) => {
    const monthOffset = currentPeriod.month - MONTH_INDEX_OFFSET - index
    const year = currentPeriod.year + Math.floor(monthOffset / 12)
    const month = ((monthOffset % 12) + 12) % 12 + MONTH_INDEX_OFFSET

    return { year, month }
  })
}

export function toPeriodFilterValue(period: YearMonthPeriod): string {
  const paddedMonth = String(period.month).padStart(2, '0')
  return `${period.year}-${paddedMonth}`
}

export function parsePeriodFilterValue(value: string): YearMonthPeriod | null {
  const [yearLabel, monthLabel] = value.split('-')
  const year = Number(yearLabel)
  const month = Number(monthLabel)

  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    return null
  }

  return { year, month }
}
