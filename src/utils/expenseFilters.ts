import type { Expense, ExpenseCategory } from '../types/expense'

export type ExpenseCategoryFilter = 'All' | ExpenseCategory

export interface ExpenseFilterCriteria {
  query: string
  category: ExpenseCategoryFilter
}

export function filterExpenses(
  expenses: readonly Expense[],
  { query, category }: ExpenseFilterCriteria,
): Expense[] {
  const normalizedQuery = query.trim().toLowerCase()

  return expenses.filter((expense) => {
    const matchesCategory =
      category === 'All' || expense.category === category
    const matchesQuery =
      normalizedQuery.length === 0 ||
      expense.name.toLowerCase().includes(normalizedQuery)

    return matchesCategory && matchesQuery
  })
}

export function hasActiveFilters({
  query,
  category,
}: ExpenseFilterCriteria): boolean {
  return query.trim().length > 0 || category !== 'All'
}
