export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Other',
] as const

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export interface CategoryStyle {
  badgeClass: string
  dotClass: string
  barClass: string
  chartColor: string
}

export const CATEGORY_STYLES: Record<ExpenseCategory, CategoryStyle> = {
  Food: {
    badgeClass:
      'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
    chartColor: '#f59e0b',
  },
  Travel: {
    badgeClass:
      'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/30',
    dotClass: 'bg-sky-500',
    barClass: 'bg-sky-500',
    chartColor: '#0ea5e9',
  },
  Shopping: {
    badgeClass:
      'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-500/30',
    dotClass: 'bg-violet-500',
    barClass: 'bg-violet-500',
    chartColor: '#8b5cf6',
  },
  Bills: {
    badgeClass:
      'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-500',
    chartColor: '#10b981',
  },
  Entertainment: {
    badgeClass:
      'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-500',
    chartColor: '#f43f5e',
  },
  Other: {
    badgeClass:
      'bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30',
    dotClass: 'bg-slate-500',
    barClass: 'bg-slate-500',
    chartColor: '#64748b',
  },
}
