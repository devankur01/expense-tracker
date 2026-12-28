import { EXPENSE_CATEGORIES } from '../constants/categories'
import type { Expense, ExpenseCategory, NewExpenseInput } from '../types/expense'
import { parseIsoDateParts } from './formatters'

export const CSV_COLUMNS = ['name', 'amount', 'category', 'date'] as const
export const MAX_CSV_IMPORT_ROWS = 5000
const MAX_EXPENSE_NAME_LENGTH = 100

const CATEGORY_LOOKUP = new Map<string, ExpenseCategory>(
  EXPENSE_CATEGORIES.map((category) => [category.toLowerCase(), category]),
)

const HEADER_ALIASES: Record<(typeof CSV_COLUMNS)[number], readonly string[]> = {
  name: ['name', 'expense', 'expensename', 'description', 'title'],
  amount: ['amount', 'cost', 'price'],
  category: ['category', 'type'],
  date: ['date', 'spenton'],
}

export interface CsvImportIssue {
  line: number
  message: string
}

export interface CsvParseResult {
  expenses: NewExpenseInput[]
  issues: CsvImportIssue[]
  notices: string[]
}

interface CsvRecord {
  line: number
  cells: string[]
}

export function expensesToCsv(expenses: readonly Expense[]): string {
  const lines = [
    CSV_COLUMNS.join(','),
    ...expenses.map((expense) =>
      [
        expense.name,
        formatCsvAmount(expense.amount),
        expense.category,
        expense.date,
      ]
        .map(escapeCsvField)
        .join(','),
    ),
  ]

  return `\uFEFF${lines.join('\r\n')}\r\n`
}

export function parseExpenseCsv(text: string): CsvParseResult {
  const records = parseCsvRecords(text)
  if (records.length === 0) {
    return {
      expenses: [],
      issues: [],
      notices: ['That file has no expense rows.'],
    }
  }

  const [header, ...dataRecords] = records
  const columnIndex = mapColumns(header.cells)
  const missing = CSV_COLUMNS.filter((column) => columnIndex[column] === undefined)

  if (missing.length > 0) {
    return {
      expenses: [],
      issues: [
        {
          line: header.line,
          message: `Missing columns: ${missing.join(', ')}. Use name, amount, category, and date.`,
        },
      ],
      notices: [],
    }
  }

  const notices: string[] = []
  const readableRecords = dataRecords.slice(0, MAX_CSV_IMPORT_ROWS)
  if (dataRecords.length > MAX_CSV_IMPORT_ROWS) {
    const firstSkipped = dataRecords[MAX_CSV_IMPORT_ROWS]
    notices.push(
      `${dataRecords.length - MAX_CSV_IMPORT_ROWS} rows starting at row ${firstSkipped.line} were left out. Imports are limited to ${MAX_CSV_IMPORT_ROWS} rows.`,
    )
  }

  const expenses: NewExpenseInput[] = []
  const issues: CsvImportIssue[] = []

  for (const record of readableRecords) {
    const parsed = parseExpenseRecord(record, columnIndex)
    if ('message' in parsed) {
      issues.push({ line: record.line, message: parsed.message })
      continue
    }
    expenses.push(parsed.expense)
  }

  return { expenses, issues, notices }
}

export function formatCsvImportFeedback(result: {
  added: number
  skippedDuplicates: number
  issues: readonly CsvImportIssue[]
  notices: readonly string[]
}): { summary: string; details: string[] } {
  const parts: string[] = []

  if (result.added > 0) {
    parts.push(`Imported ${countNoun(result.added, 'expense', 'expenses')}.`)
  } else if (
    result.skippedDuplicates === 0 &&
    result.issues.length === 0 &&
    result.notices.length === 0
  ) {
    parts.push('Nothing was imported.')
  } else {
    parts.push('Nothing new was imported.')
  }

  if (result.skippedDuplicates > 0) {
    parts.push(
      `Skipped ${countNoun(result.skippedDuplicates, 'duplicate', 'duplicates')}.`,
    )
  }

  if (result.issues.length > 0) {
    parts.push(
      `${countNoun(result.issues.length, 'row', 'rows')} could not be read.`,
    )
  }

  const details = result.issues
    .slice(0, 5)
    .map((issue) => `Row ${issue.line}: ${issue.message}`)

  if (result.issues.length > 5) {
    details.push(`And ${result.issues.length - 5} more rows.`)
  }

  details.push(...result.notices)

  return { summary: parts.join(' '), details }
}

function mapColumns(cells: readonly string[]): Partial<Record<(typeof CSV_COLUMNS)[number], number>> {
  const columnIndex: Partial<Record<(typeof CSV_COLUMNS)[number], number>> = {}

  cells.forEach((cell, index) => {
    const normalized = normalizeHeader(cell)
    for (const column of CSV_COLUMNS) {
      if (columnIndex[column] !== undefined) continue
      if (HEADER_ALIASES[column].includes(normalized)) {
        columnIndex[column] = index
      }
    }
  })

  return columnIndex
}

function parseExpenseRecord(
  record: CsvRecord,
  columnIndex: Partial<Record<(typeof CSV_COLUMNS)[number], number>>,
): { expense: NewExpenseInput } | { message: string } {
  const nameResult = parseName(cellAt(record.cells, columnIndex.name))
  if (typeof nameResult !== 'string') return nameResult

  const amount = parseAmount(cellAt(record.cells, columnIndex.amount))
  if (amount === null) {
    return { message: 'Amount must be a number greater than zero.' }
  }

  const category = parseCategory(cellAt(record.cells, columnIndex.category))
  if (category === null) {
    return {
      message: `Category must be one of ${formatCategoryList()}.`,
    }
  }

  const date = normalizeExpenseDate(cellAt(record.cells, columnIndex.date))
  if (date === null) {
    return { message: 'Date must be YYYY-MM-DD or M/D/YYYY.' }
  }

  return {
    expense: {
      name: nameResult,
      amount,
      category,
      date,
    },
  }
}

function parseName(raw: string): string | { message: string } {
  let name = raw.trim()
  if (/^'[=+\-@]/.test(name)) {
    name = name.slice(1).trim()
  }

  if (name.length === 0) {
    return { message: 'Name is required.' }
  }

  if (name.length > MAX_EXPENSE_NAME_LENGTH) {
    return {
      message: `Name must be ${MAX_EXPENSE_NAME_LENGTH} characters or fewer.`,
    }
  }

  return name
}

function parseAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(/[$\s]/g, '').replace(/,/g, '')
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null

  const amount = Number(cleaned)
  if (!Number.isFinite(amount) || amount <= 0) return null

  return Math.round(amount * 100) / 100
}

function parseCategory(raw: string): ExpenseCategory | null {
  return CATEGORY_LOOKUP.get(raw.trim().toLowerCase()) ?? null
}

function normalizeExpenseDate(raw: string): string | null {
  const value = raw.trim()
  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(value)
  if (isoMatch) {
    return toIsoDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]))
  }

  const usMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(value)
  if (usMatch) {
    return toIsoDate(Number(usMatch[3]), Number(usMatch[1]), Number(usMatch[2]))
  }

  return null
}

function toIsoDate(year: number, month: number, day: number): string | null {
  const iso = `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`
  if (parseIsoDateParts(iso) === null) return null

  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return iso
}

function cellAt(cells: readonly string[], index: number | undefined): string {
  if (index === undefined) return ''
  return cells[index] ?? ''
}

function formatCategoryList(): string {
  const labels = [...EXPENSE_CATEGORIES]
  const last = labels.pop()
  return `${labels.join(', ')}, or ${last}`
}

function formatCsvAmount(amount: number): string {
  const cents = Math.round(amount * 100)
  const whole = Math.trunc(cents / 100)
  const fraction = Math.abs(cents % 100)
  if (fraction === 0) return String(whole)
  return `${whole}.${String(fraction).padStart(2, '0')}`
}

function escapeCsvField(value: string): string {
  const protectedValue = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",\n\r]/.test(protectedValue)) {
    return `"${protectedValue.replaceAll('"', '""')}"`
  }
  return protectedValue
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replaceAll(/[\s_-]+/g, '')
}

function countNoun(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function parseCsvRecords(text: string): CsvRecord[] {
  const source = text.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').replaceAll('\r', '\n')
  const records: CsvRecord[] = []
  let cells: string[] = []
  let field = ''
  let inQuotes = false
  let line = 1
  let recordStart = 1

  const pushRecord = () => {
    cells.push(field)
    field = ''
    const isEmpty = cells.every((cell) => cell.trim() === '')
    if (!isEmpty) {
      records.push({ line: recordStart, cells })
    }
    cells = []
  }

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]

    if (inQuotes) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"'
          index += 1
          continue
        }
        inQuotes = false
        continue
      }

      if (char === '\n') {
        field += '\n'
        line += 1
      } else {
        field += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
      continue
    }

    if (char === ',') {
      cells.push(field)
      field = ''
      continue
    }

    if (char === '\n') {
      pushRecord()
      line += 1
      recordStart = line
      continue
    }

    field += char
  }

  if (field.length > 0 || cells.length > 0) {
    pushRecord()
  }

  return records
}
