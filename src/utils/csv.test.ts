import { describe, expect, it } from 'vitest'
import type { Expense } from '../types/expense'
import {
  expensesToCsv,
  formatCsvImportFeedback,
  parseExpenseCsv,
} from './csv'

const lunch: Expense = {
  id: 'exp-1',
  name: 'Team lunch, Friday',
  amount: 1250.5,
  category: 'Food',
  date: '2026-12-01',
}

describe('expensesToCsv', () => {
  it('writes a header and escapes commas, quotes, and formula-like names', () => {
    const csv = expensesToCsv([
      lunch,
      {
        id: 'exp-2',
        name: '=SUM(A1)',
        amount: 12,
        category: 'Bills',
        date: '2026-12-02',
      },
      {
        id: 'exp-3',
        name: 'He said "hi"',
        amount: 8,
        category: 'Other',
        date: '2026-12-03',
      },
    ])

    expect(csv.charCodeAt(0)).toBe(0xfeff)
    expect(csv).toContain('name,amount,category,date')
    expect(csv).toContain('"Team lunch, Friday",1250.50,Food,2026-12-01')
    expect(csv).toContain(`"'=SUM(A1)",12,Bills,2026-12-02`)
    expect(csv).toContain('"He said ""hi""",8,Other,2026-12-03')
  })
})

describe('parseExpenseCsv', () => {
  it('round-trips exported expenses and accepts spreadsheet header aliases', () => {
    const parsed = parseExpenseCsv(expensesToCsv([lunch]))

    expect(parsed.issues).toEqual([])
    expect(parsed.expenses).toEqual([
      {
        name: 'Team lunch, Friday',
        amount: 1250.5,
        category: 'Food',
        date: '2026-12-01',
      },
    ])

    const aliased = parseExpenseCsv(
      'Expense Name,Cost,Type,Spent On\nCoffee,$4.50,food,12/1/2026\n',
    )
    expect(aliased.expenses).toEqual([
      {
        name: 'Coffee',
        amount: 4.5,
        category: 'Food',
        date: '2026-12-01',
      },
    ])
  })

  it('keeps valid rows and reports invalid ones', () => {
    const parsed = parseExpenseCsv(
      [
        'name,amount,category,date',
        'Coffee,4.50,Food,2026-12-01',
        ',5,Food,2026-01-01',
        'Free,0,Food,2026-01-01',
        'Mystery,12,Groceries,2026-01-01',
        'Bad date,12,Food,02/31/2026',
        'Leap,9,Travel,2024-02-29',
        `${'A'.repeat(101)},3,Other,2026-01-02`,
      ].join('\n'),
    )

    expect(parsed.expenses.map((expense) => expense.name)).toEqual([
      'Coffee',
      'Leap',
    ])
    expect(parsed.expenses[1]?.date).toBe('2024-02-29')
    expect(parsed.issues.map((issue) => issue.message)).toEqual([
      'Name is required.',
      'Amount must be a number greater than zero.',
      'Category must be one of Food, Travel, Shopping, Bills, Entertainment, or Other.',
      'Date must be YYYY-MM-DD or M/D/YYYY.',
      'Name must be 100 characters or fewer.',
    ])
    expect(parsed.issues[0]?.line).toBe(3)
  })

  it('reports a missing header and an empty file without throwing', () => {
    expect(parseExpenseCsv('').notices).toEqual([
      'That file has no expense rows.',
    ])
    expect(parseExpenseCsv('name,amount\nCoffee,4\n').issues[0]?.message).toMatch(
      /Missing columns: category, date/,
    )
  })

  it('stops after the import row limit and records how many were left out', () => {
    const rows = ['name,amount,category,date']
    for (let index = 0; index < 5002; index += 1) {
      rows.push(`Item ${index},1,Food,2026-01-01`)
    }

    const parsed = parseExpenseCsv(rows.join('\n'))
    expect(parsed.expenses).toHaveLength(5000)
    expect(parsed.notices[0]).toMatch(/2 rows starting at row 5002/)
  })
})

describe('formatCsvImportFeedback', () => {
  it('describes imported rows, duplicates, and the first invalid rows', () => {
    const feedback = formatCsvImportFeedback({
      added: 1,
      skippedDuplicates: 2,
      issues: [
        { line: 4, message: 'Name is required.' },
        { line: 5, message: 'Amount must be a number greater than zero.' },
      ],
      notices: [],
    })

    expect(feedback.summary).toBe(
      'Imported 1 expense. Skipped 2 duplicates. 2 rows could not be read.',
    )
    expect(feedback.details).toEqual([
      'Row 4: Name is required.',
      'Row 5: Amount must be a number greater than zero.',
    ])
  })
})
