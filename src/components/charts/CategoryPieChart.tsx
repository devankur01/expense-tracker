import { useMemo } from 'react'
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { formatCurrency } from '../../utils/formatters'
import { ChartCard } from './ChartCard'
import {
  CHART_LEGEND_STYLE,
  CHART_TOOLTIP_CONTENT_STYLE,
  CHART_TOOLTIP_TEXT_STYLE,
} from './chartTheme'

export interface PieChartSlice {
  name: string
  value: number
  color: string
}

interface CategoryPieChartProps {
  title: string
  subtitle: string
  data: readonly PieChartSlice[]
  emptyTitle?: string
  emptyDescription?: string
}

export function CategoryPieChart({
  title,
  subtitle,
  data,
  emptyTitle,
  emptyDescription,
}: CategoryPieChartProps) {
  const chartData = useMemo(() => [...data], [data])

  return (
    <ChartCard
      title={title}
      subtitle={subtitle}
      isEmpty={data.length === 0}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={56}
            outerRadius={88}
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatCurrency(Number(value ?? 0))}
            contentStyle={CHART_TOOLTIP_CONTENT_STYLE}
            itemStyle={CHART_TOOLTIP_TEXT_STYLE}
            labelStyle={CHART_TOOLTIP_TEXT_STYLE}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={CHART_LEGEND_STYLE}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
