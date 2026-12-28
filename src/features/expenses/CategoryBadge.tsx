import { CATEGORY_STYLES } from '../../constants/categories'
import type { ExpenseCategory } from '../../types/expense'

interface CategoryBadgeProps {
  category: ExpenseCategory
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const styles = CATEGORY_STYLES[category]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles.badgeClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${styles.dotClass}`}
        aria-hidden="true"
      />
      {category}
    </span>
  )
}
