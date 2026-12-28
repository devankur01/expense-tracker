import type { ExpenseCategory } from '../constants/categories'

export type { ExpenseCategory }

export interface Expense {
  id: string
  name: string
  amount: number
  category: ExpenseCategory
  date: string
}

export type NewExpenseInput = Omit<Expense, 'id'>
