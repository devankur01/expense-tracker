const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
})

const SHORT_MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
})

export interface IsoDateParts {
  year: number
  month: number
  day: number
}

export function parseIsoDateParts(dateString: string): IsoDateParts | null {
  if (!dateString) return null
  const parts = dateString.split('-')
  if (parts.length !== 3) return null

  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null
  }

  return { year, month, day }
}

export function formatCurrency(amount: number): string {
  return CURRENCY_FORMATTER.format(amount)
}

export function formatDate(dateString: string): string {
  if (!dateString) return '—'
  const parsed = parseIsoDateParts(dateString)
  if (!parsed) return dateString

  const date = new Date(parsed.year, parsed.month - 1, parsed.day)
  return SHORT_DATE_FORMATTER.format(date)
}

export function formatMonthYearLabel(
  year: number,
  month: number,
  short = false,
): string {
  const date = new Date(year, month - 1, 1)
  return short
    ? SHORT_MONTH_YEAR_FORMATTER.format(date)
    : MONTH_YEAR_FORMATTER.format(date)
}

export function getTodayIsoDate(): string {
  return new Date().toLocaleDateString('en-CA')
}

export function formatCurrentMonthLabel(): string {
  return MONTH_YEAR_FORMATTER.format(new Date())
}
