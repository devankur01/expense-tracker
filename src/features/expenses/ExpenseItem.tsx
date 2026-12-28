import { memo } from 'react'
import type { Expense } from '../../types/expense'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { CategoryBadge } from './CategoryBadge'

interface ExpenseItemProps {
  expense: Expense
  isEditing?: boolean
  onEditRequest: (expense: Expense) => void
  onDeleteRequest: (expense: Expense) => void
}

export const ExpenseItem = memo(function ExpenseItem({
  expense,
  isEditing = false,
  onEditRequest,
  onDeleteRequest,
}: ExpenseItemProps) {
  return (
    <li
      className={`flex items-center justify-between gap-4 px-6 py-4 transition-colors duration-150 sm:px-7 ${
        isEditing
          ? 'bg-indigo-50/50 dark:bg-indigo-950/40'
          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/50'
      }`}
    >
      <div className="min-w-0 space-y-1.5">
        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100 sm:text-base">
          {expense.name || '—'}
        </p>
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
          <CategoryBadge category={expense.category} />
          <span
            className="text-slate-300 dark:text-slate-600"
            aria-hidden="true"
          >
            •
          </span>
          <span>{formatDate(expense.date)}</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <p className="text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100 sm:text-lg">
          {formatCurrency(expense.amount)}
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEditRequest(expense)}
            aria-label={`Edit ${expense.name || 'expense'}`}
            className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-500 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 20h9" />
              <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onDeleteRequest(expense)}
            aria-label={`Delete ${expense.name || 'expense'}`}
            className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              <line x1="10" x2="10" y1="11" y2="17" />
              <line x1="14" x2="14" y1="11" y2="17" />
            </svg>
          </button>
        </div>
      </div>
    </li>
  )
})
