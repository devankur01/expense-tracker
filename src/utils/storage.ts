import { EXPENSE_CATEGORIES } from '../constants/categories'
import type { Expense, ExpenseCategory } from '../types/expense'
import { parseIsoDateParts } from './formatters'
import { logger } from './logger'

export const EXPENSES_STORAGE_KEY = 'expense-tracker:expenses:v1'
const STORAGE_VERSION = 1
const MAX_EXPENSE_NAME_LENGTH = 100

interface StoredExpensesPayload {
  version: number
  expenses: Expense[]
}

const VALID_CATEGORIES = new Set<string>(EXPENSE_CATEGORIES)

function isValidExpenseCategory(value: unknown): value is ExpenseCategory {
  return typeof value === 'string' && VALID_CATEGORIES.has(value)
}

function isValidExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false

  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.name === 'string' &&
    record.name.trim().length > 0 &&
    record.name.length <= MAX_EXPENSE_NAME_LENGTH &&
    typeof record.amount === 'number' &&
    Number.isFinite(record.amount) &&
    record.amount > 0 &&
    isValidExpenseCategory(record.category) &&
    typeof record.date === 'string' &&
    parseIsoDateParts(record.date) !== null
  )
}

export function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(EXPENSES_STORAGE_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      logger.warn('Ignoring invalid expenses storage payload shape', {
        scope: 'storage.loadExpenses',
      })
      return []
    }

    const payload = parsed as Partial<StoredExpensesPayload>
    if (
      payload.version !== STORAGE_VERSION ||
      !Array.isArray(payload.expenses)
    ) {
      logger.warn('Ignoring expenses storage with unsupported version', {
        scope: 'storage.loadExpenses',
        details: { version: payload.version },
      })
      return []
    }

    return payload.expenses.filter(isValidExpense)
  } catch (error) {
    logger.warn('Failed to parse expenses from localStorage; falling back to empty list', {
      scope: 'storage.loadExpenses',
      error,
    })
    return []
  }
}

export function saveExpenses(expenses: readonly Expense[]): void {
  if (typeof window === 'undefined') return

  try {
    const payload: StoredExpensesPayload = {
      version: STORAGE_VERSION,
      expenses: [...expenses],
    }
    window.localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(payload))
  } catch (error) {
    logger.warn('Failed to persist expenses to localStorage', {
      scope: 'storage.saveExpenses',
      error,
    })
  }
}
