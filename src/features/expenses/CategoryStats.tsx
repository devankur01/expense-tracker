import { Card } from '../../components/ui/Card'
import { CATEGORY_STYLES } from '../../constants/categories'
import { formatCurrency } from '../../utils/formatters'
import type { CategoryStat } from '../../utils/expenseStats'
import { CategoryBadge } from './CategoryBadge'

interface CategoryStatsProps {
  stats: CategoryStat[]
}

export function CategoryStats({ stats }: CategoryStatsProps) {
  return (
    <Card className="p-6 sm:p-7">
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Category Breakdown
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Spending totals and share across each category
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const styles = CATEGORY_STYLES[stat.category]
          const roundedPercent = Math.round(stat.percentage)

          return (
            <div
              key={stat.category}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800/70"
            >
              <div className="flex items-center justify-between gap-2">
                <CategoryBadge category={stat.category} />
                <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  {stat.count} {stat.count === 1 ? 'expense' : 'expenses'}
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(stat.total)}
                </p>
                <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                  {roundedPercent}%
                </span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/70">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${styles.barClass}`}
                  style={{ width: `${stat.percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
