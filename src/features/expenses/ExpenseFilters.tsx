import {
  CATEGORY_STYLES,
  EXPENSE_CATEGORIES,
} from '../../constants/categories'
import type { ExpenseCategoryFilter } from '../../utils/expenseFilters'

interface ExpenseFiltersProps {
  searchQuery: string
  selectedCategory: ExpenseCategoryFilter
  onSearchChange: (query: string) => void
  onCategoryChange: (category: ExpenseCategoryFilter) => void
}

const FILTER_OPTIONS: readonly ExpenseCategoryFilter[] = [
  'All',
  ...EXPENSE_CATEGORIES,
]

export function ExpenseFilters({
  searchQuery,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
}: ExpenseFiltersProps) {
  return (
    <div className="flex flex-col gap-3.5 border-b border-slate-100 bg-slate-50/40 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/40 sm:px-7">
      <div className="relative">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="text"
          role="searchbox"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search expenses by name..."
          aria-label="Search expenses by name"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-10 text-sm text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-3 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600"
        />

        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-700 dark:hover:text-slate-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        ) : null}
      </div>

      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter expenses by category"
      >
        {FILTER_OPTIONS.map((option) => {
          const isSelected = selectedCategory === option
          const dotClass =
            option === 'All' ? null : CATEGORY_STYLES[option].dotClass

          return (
            <button
              key={option}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onCategoryChange(option)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs dark:bg-indigo-600 dark:text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:hover:text-white'
              }`}
            >
              {dotClass ? (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : dotClass}`}
                  aria-hidden="true"
                />
              ) : null}
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}
