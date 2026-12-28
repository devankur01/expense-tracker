import { useState } from 'react'
import { StatCard } from '../../components/ui/StatCard'
import type { AnalyticsSummary } from '../../utils/expenseStats'
import {
  formatCurrentMonthLabel,
  formatCurrency,
} from '../../utils/formatters'
import { CategoryBadge } from './CategoryBadge'

interface AnalyticsDashboardProps {
  analytics: AnalyticsSummary
}

export function AnalyticsDashboard({ analytics }: AnalyticsDashboardProps) {
  const [currentMonthLabel] = useState(formatCurrentMonthLabel)

  const highestCategory = analytics.highestCategory

  return (
    <section aria-label="Expense analytics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Expenses"
          value={formatCurrency(analytics.totalAmount)}
          footer="All recorded expenses"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4.5 w-4.5"
              aria-hidden="true"
            >
              <line x1="12" x2="12" y1="2" y2="22" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
        />

        <StatCard
          label="This Month"
          value={formatCurrency(analytics.currentMonthAmount)}
          footer={currentMonthLabel}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4.5 w-4.5"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="4" rx="2" />
              <path d="M16 2v4" />
              <path d="M8 2v4" />
              <path d="M3 10h18" />
            </svg>
          }
        />

        <StatCard
          label="Highest Category"
          value={highestCategory ? formatCurrency(highestCategory.total) : '—'}
          footer={
            highestCategory ? (
              <>
                <CategoryBadge category={highestCategory.category} />
                <span className="tabular-nums">
                  {Math.round(highestCategory.percentage)}%
                </span>
              </>
            ) : (
              'No expenses yet'
            )
          }
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4.5 w-4.5"
              aria-hidden="true"
            >
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
          }
        />

        <StatCard
          label="Transactions"
          value={String(analytics.transactionCount)}
          footer={
            analytics.transactionCount === 1
              ? 'Recorded expense'
              : 'Recorded expenses'
          }
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4.5 w-4.5"
              aria-hidden="true"
            >
              <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
              <path d="M8 7h8" />
              <path d="M8 11h8" />
              <path d="M8 15h5" />
            </svg>
          }
        />
      </div>
    </section>
  )
}
