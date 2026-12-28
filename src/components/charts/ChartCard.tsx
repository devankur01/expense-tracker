import type { ReactNode } from 'react'
import { Card } from '../ui/Card'

interface ChartCardProps {
  title: string
  subtitle: string
  isEmpty: boolean
  emptyTitle?: string
  emptyDescription?: string
  children: ReactNode
}

export function ChartCard({
  title,
  subtitle,
  isEmpty,
  emptyTitle = 'No chart data yet',
  emptyDescription = 'Add expenses to visualize your spending.',
  children,
}: ChartCardProps) {
  return (
    <Card className="p-6 sm:p-7">
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      </div>

      {isEmpty ? (
        <div className="mt-5 flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center dark:border-slate-800 dark:bg-slate-800/30">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {emptyTitle}
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="mt-5 h-72 w-full min-w-0">{children}</div>
      )}
    </Card>
  )
}
