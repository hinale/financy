const CENTS_IN_REAL = 100
const BRAZILIAN_LOCALE = 'pt-BR'
const BRAZILIAN_CURRENCY = 'BRL'
const INCOME_SIGN = '+'
const EXPENSE_SIGN = '−'

const currencyFormatter = new Intl.NumberFormat(BRAZILIAN_LOCALE, {
  style: 'currency',
  currency: BRAZILIAN_CURRENCY,
})

const shortDateFormatter = new Intl.DateTimeFormat(BRAZILIAN_LOCALE, {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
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
  const formattedAmount = formatCurrencyFromCents(amountInCents)
  const sign = type === 'INCOME' ? INCOME_SIGN : EXPENSE_SIGN

  return `${sign} ${formattedAmount}`
}
