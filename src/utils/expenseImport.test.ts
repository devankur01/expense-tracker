import { describe, expect, it } from 'vitest'
import type { Expense } from '../types/expense'
import { applyExpenseImport } from './expenseImport'

const existing: Expense = {
  id: 'exp-1',
  name: 'Groceries',
  amount: 64.25,
  category: 'Food',
  date: '2026-12-21',
}

describe('applyExpenseImport', () => {
  it('adds new rows ahead of existing ones and skips duplicates in the file and the ledger', () => {
    let nextId = 2
    const result = applyExpenseImport(
      [existing],
      [
        {
          name: ' groceries ',
          amount: 64.25,
          category: 'Food',
          date: '2026-12-21',
        },
        {
          name: 'Coffee',
          amount: 4.5,
          category: 'Food',
          date: '2026-12-01',
        },
        {
          name: 'Coffee',
          amount: 4.5,
          category: 'Food',
          date: '2026-12-01',
        },
      ],
      'merge',
      () => `exp-${nextId++}`,
    )

    expect(result.added).toBe(1)
    expect(result.skippedDuplicates).toBe(2)
    expect(result.expenses.map((expense) => expense.name)).toEqual([
      'Coffee',
      'Groceries',
    ])
    expect(result.expenses[0]?.id).toBe('exp-2')
  })

  it('replaces the current ledger and still dedupes the incoming file', () => {
    const result = applyExpenseImport(
      [existing],
      [
        {
          name: 'Rent',
          amount: 900,
          category: 'Bills',
          date: '2026-12-01',
        },
        {
          name: 'Rent',
          amount: 900,
          category: 'Bills',
          date: '2026-12-01',
        },
      ],
      'replace',
      () => 'exp-new',
    )

    expect(result.expenses).toEqual([
      {
        id: 'exp-new',
        name: 'Rent',
        amount: 900,
        category: 'Bills',
        date: '2026-12-01',
      },
    ])
    expect(result.skippedDuplicates).toBe(1)
  })
})
