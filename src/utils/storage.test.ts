import { describe, expect, it, vi } from 'vitest'
import type { Expense } from '../types/expense'
import {
  EXPENSES_STORAGE_KEY,
  loadExpenses,
  saveExpenses,
} from './storage'

describe('storage utility', () => {
  it('returns an empty array when localStorage has no saved data', () => {
    expect(loadExpenses()).toEqual([])
  })

  it('falls back to an empty array when JSON is corrupted', () => {
    window.localStorage.setItem(EXPENSES_STORAGE_KEY, '{not-valid-json')

    expect(loadExpenses()).toEqual([])
  })

  it('falls back to an empty array when payload version or structure is invalid', () => {
    window.localStorage.setItem(
      EXPENSES_STORAGE_KEY,
      JSON.stringify({ version: 99, expenses: [] }),
    )
    expect(loadExpenses()).toEqual([])

    window.localStorage.setItem(
      EXPENSES_STORAGE_KEY,
      JSON.stringify({ version: 1, expenses: 'not-an-array' }),
    )
    expect(loadExpenses()).toEqual([])
  })

  it('filters out malformed expense entries while preserving valid ones', () => {
    const validExpense: Expense = {
      id: 'exp-1',
      name: 'Lunch',
      amount: 18.5,
      category: 'Food',
      date: '2026-12-18',
    }

    window.localStorage.setItem(
      EXPENSES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        expenses: [
          validExpense,
          { id: '', name: 'Missing id', amount: 10, category: 'Food', date: '2026-12-18' },
          { id: 'exp-2', name: 'Zero amount', amount: 0, category: 'Food', date: '2026-12-18' },
          { id: 'exp-3', name: 'Bad category', amount: 12, category: 'UnknownCat', date: '2026-12-18' },
          { id: 'exp-4', name: 'Bad date', amount: 12, category: 'Food', date: 'not-a-date' },
          { id: 'exp-5', name: '   ', amount: 12, category: 'Food', date: '2026-12-18' },
          null,
        ],
      }),
    )

    expect(loadExpenses()).toEqual([validExpense])
  })

  it('saves and loads valid expenses using the versioned storage key', () => {
    const expenses: Expense[] = [
      {
        id: 'exp-1',
        name: 'Train ticket',
        amount: 45,
        category: 'Travel',
        date: '2026-12-18',
      },
    ]

    saveExpenses(expenses)

    expect(loadExpenses()).toEqual(expenses)
  })

  it('handles localStorage errors gracefully without throwing', () => {
    const getSpy = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('Storage disabled')
      })
    const setSpy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError')
      })

    expect(loadExpenses()).toEqual([])
    expect(() =>
      saveExpenses([
        {
          id: '1',
          name: 'Test',
          amount: 5,
          category: 'Other',
          date: '2026-12-18',
        },
      ]),
    ).not.toThrow()

    getSpy.mockRestore()
    setSpy.mockRestore()
  })
})
