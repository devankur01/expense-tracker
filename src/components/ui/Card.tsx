import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_0_rgb(15_23_42/0.04),0_8px_24px_-4px_rgb(15_23_42/0.05)] transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-[0_1px_3px_0_rgb(0_0_0/0.35),0_8px_24px_-4px_rgb(0_0_0/0.3)] ${className}`.trim()}
    >
      {children}
    </div>
  )
}
