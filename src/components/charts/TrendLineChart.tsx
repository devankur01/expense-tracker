import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '../../utils/formatters'
import { ChartCard } from './ChartCard'
import {
  CHART_TOOLTIP_CONTENT_STYLE,
  CHART_TOOLTIP_TEXT_STYLE,
} from './chartTheme'

export interface TrendPoint {
  label: string
  total: number
}

interface TrendLineChartProps {
  title: string
  subtitle: string
  data: readonly TrendPoint[]
  strokeColor?: string
  emptyTitle?: string
  emptyDescription?: string
}

export function TrendLineChart({
  title,
  subtitle,
  data,
  strokeColor = '#6366f1',
  emptyTitle,
  emptyDescription,
}: TrendLineChartProps) {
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
        <LineChart
          data={chartData}
          margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--chart-grid)"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: 'var(--chart-axis)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(value) => formatCurrency(Number(value))}
            tick={{ fontSize: 12, fill: 'var(--chart-axis)' }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          <Tooltip
            formatter={(value) => [
              formatCurrency(Number(value ?? 0)),
              'Total Spend',
            ]}
            contentStyle={CHART_TOOLTIP_CONTENT_STYLE}
            itemStyle={CHART_TOOLTIP_TEXT_STYLE}
            labelStyle={CHART_TOOLTIP_TEXT_STYLE}
          />
          <Line
            type="monotone"
            dataKey="total"
            stroke={strokeColor}
            strokeWidth={2.5}
            dot={{
              r: 4,
              fill: strokeColor,
              strokeWidth: 2,
              stroke: 'var(--chart-dot-border)',
            }}
            activeDot={{
              r: 6,
              strokeWidth: 2,
              stroke: 'var(--chart-dot-border)',
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
