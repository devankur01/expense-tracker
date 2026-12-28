import type { ReactNode } from 'react'
import { Card } from './Card'

interface StatCardProps {
  label: string
  value: string
  icon: ReactNode
  footer?: ReactNode
}

export function StatCard({ label, value, icon, footer }: StatCardProps) {
  return (
    <Card className="flex flex-col justify-between p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
        {value}
      </p>

      {footer ? (
        <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          {footer}
        </div>
      ) : null}
    </Card>
  )
}
