import { CATEGORY_STYLES, EXPENSE_CATEGORIES } from '../constants/categories'
import type { Expense, ExpenseCategory } from '../types/expense'
import { formatMonthYearLabel, parseIsoDateParts } from './formatters'

export interface CategoryStat {
  category: ExpenseCategory
  total: number
  count: number
  percentage: number
}

export interface AnalyticsSummary {
  totalAmount: number
  currentMonthAmount: number
  highestCategory: CategoryStat | null
  transactionCount: number
}

export interface CategoryChartDatum {
  name: string
  value: number
  color: string
}

export interface MonthlyTrendDatum {
  monthKey: string
  label: string
  total: number
}

export function calculateCategoryStats(
  expenses: readonly Expense[],
  totalAmount: number,
): CategoryStat[] {
  const buckets = new Map<ExpenseCategory, { total: number; count: number }>()
  for (const category of EXPENSE_CATEGORIES) {
    buckets.set(category, { total: 0, count: 0 })
  }

  for (const expense of expenses) {
    const bucket = buckets.get(expense.category)
    if (!bucket) continue
    bucket.total += expense.amount
    bucket.count += 1
  }

  return EXPENSE_CATEGORIES.map((category) => {
    const bucket = buckets.get(category) ?? { total: 0, count: 0 }
    const percentage = totalAmount > 0 ? (bucket.total / totalAmount) * 100 : 0

    return {
      category,
      total: bucket.total,
      count: bucket.count,
      percentage,
    }
  })
}

export function isCurrentCalendarMonth(
  dateString: string,
  referenceDate = new Date(),
): boolean {
  const parsed = parseIsoDateParts(dateString)
  if (!parsed) return false

  return (
    parsed.year === referenceDate.getFullYear() &&
    parsed.month === referenceDate.getMonth() + 1
  )
}

export function calculateCurrentMonthExpenses(
  expenses: readonly Expense[],
  referenceDate = new Date(),
): number {
  return expenses.reduce((sum, expense) => {
    if (!isCurrentCalendarMonth(expense.date, referenceDate)) return sum
    return sum + expense.amount
  }, 0)
}

export function getHighestCategorySpend(
  categoryStats: readonly CategoryStat[],
): CategoryStat | null {
  let highest: CategoryStat | null = null

  for (const stat of categoryStats) {
    if (stat.count === 0) continue
    if (!highest || stat.total > highest.total) {
      highest = stat
    }
  }

  return highest
}

export function calculateAnalyticsSummary(
  expenses: readonly Expense[],
  categoryStats: readonly CategoryStat[],
  totalAmount: number,
  referenceDate = new Date(),
): AnalyticsSummary {
  return {
    totalAmount,
    currentMonthAmount: calculateCurrentMonthExpenses(expenses, referenceDate),
    highestCategory: getHighestCategorySpend(categoryStats),
    transactionCount: expenses.length,
  }
}

export function buildCategoryChartData(
  categoryStats: readonly CategoryStat[],
): CategoryChartDatum[] {
  return categoryStats
    .filter((stat) => stat.total > 0)
    .map((stat) => ({
      name: stat.category,
      value: stat.total,
      color: CATEGORY_STYLES[stat.category].chartColor,
    }))
}

export function calculateMonthlyTrend(
  expenses: readonly Expense[],
): MonthlyTrendDatum[] {
  const totalsByMonth = new Map<string, number>()

  for (const expense of expenses) {
    const parsed = parseIsoDateParts(expense.date)
    if (!parsed) continue

    const monthKey = `${parsed.year}-${String(parsed.month).padStart(2, '0')}`
    totalsByMonth.set(
      monthKey,
      (totalsByMonth.get(monthKey) ?? 0) + expense.amount,
    )
  }

  return Array.from(totalsByMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, total]) => {
      const [year, month] = monthKey.split('-').map(Number)
      return {
        monthKey,
        label: formatMonthYearLabel(year, month, true),
        total,
      }
    })
}
