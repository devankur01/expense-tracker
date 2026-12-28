import { CategoryPieChart } from '../../components/charts/CategoryPieChart'
import { TrendLineChart } from '../../components/charts/TrendLineChart'
import type {
  CategoryChartDatum,
  MonthlyTrendDatum,
} from '../../utils/expenseStats'

interface ExpenseChartsProps {
  categoryData: readonly CategoryChartDatum[]
  monthlyTrend: readonly MonthlyTrendDatum[]
}

export function ExpenseCharts({
  categoryData,
  monthlyTrend,
}: ExpenseChartsProps) {
  return (
    <section
      aria-label="Spending charts"
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
    >
      <CategoryPieChart
        title="Spending by Category"
        subtitle="Share of total spending across categories"
        data={categoryData}
        emptyTitle="No category breakdown yet"
        emptyDescription="Add expenses to see how your spending is distributed."
      />

      <TrendLineChart
        title="Monthly Spending Trend"
        subtitle="Total expenses grouped by calendar month"
        data={monthlyTrend}
        emptyTitle="No monthly trend yet"
        emptyDescription="Add expenses to track your monthly spending over time."
      />
    </section>
  )
}

export default ExpenseCharts
