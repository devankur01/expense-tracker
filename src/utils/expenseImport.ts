import type { Expense, NewExpenseInput } from '../types/expense'

export type ExpenseImportMode = 'merge' | 'replace'

export interface ExpenseImportResult {
  expenses: Expense[]
  added: number
  skippedDuplicates: number
}

export function expenseDuplicateKey(expense: {
  name: string
  amount: number
  category: string
  date: string
}): string {
  const cents = Math.round(expense.amount * 100)
  return `${expense.name.trim().toLowerCase()}|${cents}|${expense.category}|${expense.date}`
}

export function applyExpenseImport(
  existing: readonly Expense[],
  incoming: readonly NewExpenseInput[],
  mode: ExpenseImportMode,
  createId: () => string,
): ExpenseImportResult {
  const base = mode === 'replace' ? [] : [...existing]
  const seen = new Set(base.map((expense) => expenseDuplicateKey(expense)))
  const imported: Expense[] = []
  let skippedDuplicates = 0

  for (const input of incoming) {
    const key = expenseDuplicateKey(input)
    if (seen.has(key)) {
      skippedDuplicates += 1
      continue
    }

    seen.add(key)
    imported.push({
      id: createId(),
      name: input.name.trim(),
      amount: input.amount,
      category: input.category,
      date: input.date,
    })
  }

  return {
    expenses: [...imported, ...base],
    added: imported.length,
    skippedDuplicates,
  }
}
