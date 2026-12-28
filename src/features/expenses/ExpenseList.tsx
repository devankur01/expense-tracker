import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import type { Expense } from '../../types/expense'
import type { ExpenseCategoryFilter } from '../../utils/expenseFilters'
import { ExpenseFilters } from './ExpenseFilters'
import { ExpenseItem } from './ExpenseItem'

interface ExpenseListProps {
  expenses: Expense[]
  totalExpenseCount: number
  searchQuery: string
  selectedCategory: ExpenseCategoryFilter
  isFiltered: boolean
  editingExpenseId?: string
  onSearchChange: (query: string) => void
  onCategoryChange: (category: ExpenseCategoryFilter) => void
  onClearFilters: () => void
  onEditRequest: (expense: Expense) => void
  onDeleteRequest: (expense: Expense) => void
}

export function ExpenseList({
  expenses,
  totalExpenseCount,
  searchQuery,
  selectedCategory,
  isFiltered,
  editingExpenseId,
  onSearchChange,
  onCategoryChange,
  onClearFilters,
  onEditRequest,
  onDeleteRequest,
}: ExpenseListProps) {
  const countLabel = isFiltered
    ? `${expenses.length} of ${totalExpenseCount}`
    : `${totalExpenseCount} ${totalExpenseCount === 1 ? 'item' : 'items'}`

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800 sm:px-7">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Expenses
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            All recorded transactions in chronological order
          </p>
        </div>

        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
          {countLabel}
        </span>
      </div>

      {totalExpenseCount > 0 ? (
        <ExpenseFilters
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onSearchChange={onSearchChange}
          onCategoryChange={onCategoryChange}
        />
      ) : null}

      {totalExpenseCount === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
              <path d="M8 7h8" />
              <path d="M8 11h8" />
              <path d="M8 15h5" />
            </svg>
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
            No expenses yet
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Add your first expense using the form above to see it appear here.
          </p>
        </div>
      ) : expenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
            No matching expenses
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            No expenses matched your current search or category filter.
          </p>
          <Button
            variant="secondary"
            onClick={onClearFilters}
            className="mt-4"
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <ul
          aria-label="Expense transactions"
          className="divide-y divide-slate-100 dark:divide-slate-800"
        >
          {expenses.map((expense) => (
            <ExpenseItem
              key={expense.id}
              expense={expense}
              isEditing={expense.id === editingExpenseId}
              onEditRequest={onEditRequest}
              onDeleteRequest={onDeleteRequest}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}
