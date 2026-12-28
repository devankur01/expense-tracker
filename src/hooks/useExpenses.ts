import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Expense, NewExpenseInput } from '../types/expense'
import {
  applyExpenseImport,
} from '../utils/expenseImport'
import type { ExpenseImportMode } from '../utils/expenseImport'
import {
  buildCategoryChartData,
  calculateAnalyticsSummary,
  calculateCategoryStats,
  calculateMonthlyTrend,
} from '../utils/expenseStats'
import { loadExpenses, saveExpenses } from '../utils/storage'

interface DeletedExpenseEntry {
  expense: Expense
  index: number
}

const UNDO_TIMEOUT_MS = 4000

function createExpenseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)
  const [lastDeleted, setLastDeleted] = useState<DeletedExpenseEntry | null>(
    null,
  )
  const [isUndoPaused, setIsUndoPaused] = useState(false)

  useEffect(() => {
    saveExpenses(expenses)
  }, [expenses])

  const totalAmount = useMemo(
    () => expenses.reduce((sum, expense) => sum + expense.amount, 0),
    [expenses],
  )

  const categoryStats = useMemo(
    () => calculateCategoryStats(expenses, totalAmount),
    [expenses, totalAmount],
  )

  const analytics = useMemo(
    () => calculateAnalyticsSummary(expenses, categoryStats, totalAmount),
    [expenses, categoryStats, totalAmount],
  )

  const categoryChartData = useMemo(
    () => buildCategoryChartData(categoryStats),
    [categoryStats],
  )

  const monthlyTrend = useMemo(
    () => calculateMonthlyTrend(expenses),
    [expenses],
  )

  useEffect(() => {
    if (!lastDeleted || isUndoPaused) return

    const timerId = window.setTimeout(() => {
      setLastDeleted(null)
    }, UNDO_TIMEOUT_MS)

    return () => window.clearTimeout(timerId)
  }, [lastDeleted, isUndoPaused])

  const importExpenses = useCallback(
    (inputs: readonly NewExpenseInput[], mode: ExpenseImportMode) => {
      const result = applyExpenseImport(expenses, inputs, mode, createExpenseId)
      setExpenses(result.expenses)
      return {
        added: result.added,
        skippedDuplicates: result.skippedDuplicates,
      }
    },
    [expenses],
  )

  const addExpense = useCallback((input: NewExpenseInput) => {
    const newExpense: Expense = {
      ...input,
      id: createExpenseId(),
    }
    setExpenses((prev) => [newExpense, ...prev])
  }, [])

  const updateExpense = useCallback((id: string, input: NewExpenseInput) => {
    setExpenses((prev) =>
      prev.map((expense) =>
        expense.id === id ? { ...input, id } : expense,
      ),
    )
  }, [])

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const index = prev.findIndex((expense) => expense.id === id)
      if (index === -1) return prev
      return prev.filter((expense) => expense.id !== id)
    })

    const index = expenses.findIndex((expense) => expense.id === id)
    if (index === -1) return
    setIsUndoPaused(false)
    setLastDeleted({ expense: expenses[index], index })
  }, [expenses])

  const undoDelete = useCallback(() => {
    if (!lastDeleted) return

    const { expense, index } = lastDeleted
    setExpenses((prev) => {
      if (prev.some((item) => item.id === expense.id)) return prev
      const next = [...prev]
      const targetIndex = Math.min(index, next.length)
      next.splice(targetIndex, 0, expense)
      return next
    })
    setLastDeleted(null)
    setIsUndoPaused(false)
  }, [lastDeleted])

  const dismissUndo = useCallback(() => {
    setLastDeleted(null)
    setIsUndoPaused(false)
  }, [])

  const pauseUndoTimer = useCallback(() => setIsUndoPaused(true), [])
  const resumeUndoTimer = useCallback(() => setIsUndoPaused(false), [])

  return {
    expenses,
    totalAmount,
    categoryStats,
    analytics,
    categoryChartData,
    monthlyTrend,
    lastDeletedExpense: lastDeleted?.expense ?? null,
    addExpense,
    importExpenses,
    updateExpense,
    deleteExpense,
    undoDelete,
    dismissUndo,
    pauseUndoTimer,
    resumeUndoTimer,
  }
}
