import type { CSSProperties } from 'react'

export const CHART_TOOLTIP_CONTENT_STYLE: CSSProperties = {
  backgroundColor: 'var(--chart-tooltip-bg)',
  borderColor: 'var(--chart-tooltip-border)',
  color: 'var(--chart-tooltip-text)',
  borderRadius: '12px',
  fontSize: '12px',
  boxShadow: '0 10px 15px -3px rgb(15 23 42 / 0.16)',
}

export const CHART_TOOLTIP_TEXT_STYLE: CSSProperties = {
  color: 'var(--chart-tooltip-text)',
}

export const CHART_LEGEND_STYLE: CSSProperties = {
  fontSize: '12px',
  paddingTop: '8px',
  color: 'var(--chart-axis)',
}
