import { InternalServerError } from '../errors/internal-server.error.js'

const APPLICATION_TIME_ZONE = 'America/Sao_Paulo'
const MONTH_INDEX_OFFSET = 1
const FIRST_DAY_OF_MONTH = 1
const LAST_MONTH_OF_YEAR = 12
const CALENDAR_RESOLUTION_ERROR_MESSAGE =
  'Unable to resolve application calendar date'

type YearMonth = {
  year: number
  month: number
}

function readDatePart(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): string {
  const part = parts.find((entry) => entry.type === type)

  if (!part) {
    throw new InternalServerError(CALENDAR_RESOLUTION_ERROR_MESSAGE)
  }

  return part.value
}

function getTimeZoneOffsetMilliseconds(date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: APPLICATION_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const zonedAsUtcMilliseconds = Date.UTC(
    Number(readDatePart(parts, 'year')),
    Number(readDatePart(parts, 'month')) - MONTH_INDEX_OFFSET,
    Number(readDatePart(parts, 'day')),
    Number(readDatePart(parts, 'hour')),
    Number(readDatePart(parts, 'minute')),
    Number(readDatePart(parts, 'second')),
  )

  return zonedAsUtcMilliseconds - date.getTime()
}

export function getApplicationYearMonth(date: Date): YearMonth {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: APPLICATION_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(date)

  return {
    year: Number(readDatePart(parts, 'year')),
    month: Number(readDatePart(parts, 'month')),
  }
}

export function startOfApplicationMonth(year: number, month: number): Date {
  const utcGuess = new Date(
    Date.UTC(year, month - MONTH_INDEX_OFFSET, FIRST_DAY_OF_MONTH),
  )
  const firstOffset = getTimeZoneOffsetMilliseconds(utcGuess)
  const firstPass = new Date(utcGuess.getTime() - firstOffset)
  const secondOffset = getTimeZoneOffsetMilliseconds(firstPass)

  return new Date(utcGuess.getTime() - secondOffset)
}

export function startOfNextApplicationMonth(year: number, month: number): Date {
  if (month === LAST_MONTH_OF_YEAR) {
    return startOfApplicationMonth(year + 1, 1)
  }

  return startOfApplicationMonth(year, month + 1)
}
