import { useDeferredValue, useMemo, useState } from 'react'
import type { Expense } from '../types/expense'
import {
  filterExpenses,
  hasActiveFilters,
} from '../utils/expenseFilters'
import type { ExpenseCategoryFilter } from '../utils/expenseFilters'

export function useExpenseFilters(expenses: readonly Expense[]) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] =
    useState<ExpenseCategoryFilter>('All')

  const deferredQuery = useDeferredValue(searchQuery)

  const filteredExpenses = useMemo(
    () =>
      filterExpenses(expenses, {
        query: deferredQuery,
        category: selectedCategory,
      }),
    [expenses, deferredQuery, selectedCategory],
  )

  const isFiltered = hasActiveFilters({
    query: searchQuery,
    category: selectedCategory,
  })

  function clearFilters() {
    setSearchQuery('')
    setSelectedCategory('All')
  }

  return {
    searchQuery,
    selectedCategory,
    filteredExpenses,
    isFiltered,
    setSearchQuery,
    setSelectedCategory,
    clearFilters,
  }
}
