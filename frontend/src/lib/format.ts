const CENTS_IN_REAL = 100
const BRAZILIAN_LOCALE = 'pt-BR'
const BRAZILIAN_CURRENCY = 'BRL'
const APPLICATION_TIME_ZONE = 'America/Sao_Paulo'
const INCOME_SIGN = '+'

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
