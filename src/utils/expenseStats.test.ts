import { describe, expect, it } from 'vitest'
import type { Expense } from '../types/expense'
import {
  buildCategoryChartData,
  calculateAnalyticsSummary,
  calculateCategoryStats,
  calculateCurrentMonthExpenses,
  calculateMonthlyTrend,
  getHighestCategorySpend,
  isCurrentCalendarMonth,
} from './expenseStats'

const SAMPLE_EXPENSES: Expense[] = [
  {
    id: '1',
    name: 'Groceries',
    amount: 120.5,
    category: 'Food',
    date: '2026-12-05',
  },
  {
    id: '2',
    name: 'Flight',
    amount: 300,
    category: 'Travel',
    date: '2026-12-10',
  },
  {
    id: '3',
    name: 'Coffee',
    amount: 9.5,
    category: 'Food',
    date: '2026-11-22',
  },
]

describe('expenseStats', () => {
  it('returns zeroed stats for all categories when expenses list is empty', () => {
    const stats = calculateCategoryStats([], 0)

    expect(stats).toHaveLength(6)
    expect(stats.every((s) => s.total === 0 && s.count === 0 && s.percentage === 0)).toBe(true)
  })

  it('aggregates category totals, counts, and percentages accurately', () => {
    const total = 430
    const stats = calculateCategoryStats(SAMPLE_EXPENSES, total)

    const food = stats.find((s) => s.category === 'Food')
    const travel = stats.find((s) => s.category === 'Travel')
    const bills = stats.find((s) => s.category === 'Bills')

    expect(food).toEqual({
      category: 'Food',
      total: 130,
      count: 2,
      percentage: (130 / 430) * 100,
    })
    expect(travel).toEqual({
      category: 'Travel',
      total: 300,
      count: 1,
      percentage: (300 / 430) * 100,
    })
    expect(bills).toEqual({
      category: 'Bills',
      total: 0,
      count: 0,
      percentage: 0,
    })
  })

  it('checks current calendar month accurately without timezone drift', () => {
    const ref = new Date(2026, 11, 18) // Dec 18, 2026

    expect(isCurrentCalendarMonth('2026-12-01', ref)).toBe(true)
    expect(isCurrentCalendarMonth('2026-12-31', ref)).toBe(true)
    expect(isCurrentCalendarMonth('2026-11-30', ref)).toBe(false)
    expect(isCurrentCalendarMonth('', ref)).toBe(false)
    expect(isCurrentCalendarMonth('invalid-date', ref)).toBe(false)
  })

  it('calculates current calendar month spend and safe highest category summary', () => {
    const ref = new Date(2026, 11, 18)
    const emptyStats = calculateCategoryStats([], 0)

    expect(getHighestCategorySpend(emptyStats)).toBeNull()
    expect(calculateAnalyticsSummary([], emptyStats, 0, ref)).toEqual({
      totalAmount: 0,
      currentMonthAmount: 0,
      highestCategory: null,
      transactionCount: 0,
    })

    const stats = calculateCategoryStats(SAMPLE_EXPENSES, 430)
    const summary = calculateAnalyticsSummary(SAMPLE_EXPENSES, stats, 430, ref)

    expect(calculateCurrentMonthExpenses(SAMPLE_EXPENSES, ref)).toBe(420.5)
    expect(summary.highestCategory?.category).toBe('Travel')
    expect(summary.highestCategory?.total).toBe(300)
    expect(summary.transactionCount).toBe(3)
  })

  it('builds non-zero pie slices and chronologically sorted monthly trend data', () => {
    const stats = calculateCategoryStats(SAMPLE_EXPENSES, 430)
    const pieData = buildCategoryChartData(stats)
    const trend = calculateMonthlyTrend(SAMPLE_EXPENSES)

    expect(pieData.map((d) => d.name)).toEqual(['Food', 'Travel'])
    expect(trend).toEqual([
      { monthKey: '2026-11', label: 'Nov 2026', total: 9.5 },
      { monthKey: '2026-12', label: 'Dec 2026', total: 420.5 },
    ])
  })
})
