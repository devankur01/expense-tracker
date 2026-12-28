import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { FormField } from '../../components/ui/FormField'
import { EXPENSE_CATEGORIES } from '../../constants/categories'
import type {
  Expense,
  ExpenseCategory,
  NewExpenseInput,
} from '../../types/expense'
import { getTodayIsoDate } from '../../utils/formatters'
import {
  hasValidationErrors,
  maxLength,
  positiveNumber,
  required,
  validateForm,
} from '../../utils/validation'
import type { ValidationErrors, ValidationSchema } from '../../utils/validation'

interface AddExpenseFormProps {
  editingExpense: Expense | null
  onAddExpense: (expense: NewExpenseInput) => void
  onUpdateExpense: (id: string, expense: NewExpenseInput) => void
  onCancelEdit: () => void
}

interface ExpenseFormValues {
  name: string
  amount: string
  date: string
}

const MAX_NAME_LENGTH = 100

const EXPENSE_VALIDATION_SCHEMA: ValidationSchema<ExpenseFormValues> = {
  name: [
    required('Expense name cannot be empty.'),
    maxLength(
      MAX_NAME_LENGTH,
      `Expense name must be ${MAX_NAME_LENGTH} characters or fewer.`,
    ),
  ],
  amount: [positiveNumber('Amount must be greater than zero.')],
  date: [required('Date is mandatory.')],
}

const BASE_INPUT_CLASS_NAME =
  'w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-3 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800'

function getInputClassName(hasError: boolean): string {
  if (hasError) {
    return `${BASE_INPUT_CLASS_NAME} border-rose-300 bg-rose-50/40 hover:border-rose-400 focus:border-rose-500 focus:ring-rose-500/15 dark:border-rose-500/60 dark:bg-rose-950/30 dark:hover:border-rose-400`
  }

  return `${BASE_INPUT_CLASS_NAME} border-slate-200 bg-slate-50/50 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600`
}

export function AddExpenseForm({
  editingExpense,
  onAddExpense,
  onUpdateExpense,
  onCancelEdit,
}: AddExpenseFormProps) {
  const isEditing = editingExpense !== null
  const nameInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(editingExpense?.name ?? '')
  const [amount, setAmount] = useState(
    editingExpense ? String(editingExpense.amount) : '',
  )
  const [category, setCategory] = useState<ExpenseCategory>(
    editingExpense?.category ?? EXPENSE_CATEGORIES[0],
  )
  const [date, setDate] = useState(editingExpense?.date ?? getTodayIsoDate)
  const [errors, setErrors] = useState<ValidationErrors<ExpenseFormValues>>({})

  useEffect(() => {
    if (editingExpense) {
      nameInputRef.current?.focus()
    }
  }, [editingExpense])

  function clearFieldError(field: keyof ExpenseFormValues) {
    if (!errors[field]) return
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationErrors = validateForm(
      { name, amount, date },
      EXPENSE_VALIDATION_SCHEMA,
    )

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors)
      return
    }

    const payload: NewExpenseInput = {
      name: name.trim(),
      amount: Number(amount),
      category,
      date,
    }

    if (editingExpense) {
      onUpdateExpense(editingExpense.id, payload)
      return
    }

    onAddExpense(payload)
    setName('')
    setAmount('')
    setCategory(EXPENSE_CATEGORIES[0])
    setDate(getTodayIsoDate())
    setErrors({})
  }

  return (
    <Card
      className={`p-6 sm:p-7 ${isEditing ? 'ring-2 ring-indigo-500/20' : ''}`.trim()}
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {isEditing ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {isEditing
              ? 'Update the selected expense details and save your changes.'
              : 'Enter the expense details to add it to your session log.'}
          </p>
        </div>

        {isEditing ? (
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-500/30">
            Editing
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <FormField
              label="Expense Name"
              htmlFor="expense-name"
              error={errors.name}
              errorId="expense-name-error"
            >
              <input
                ref={nameInputRef}
                id="expense-name"
                type="text"
                maxLength={MAX_NAME_LENGTH}
                value={name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'expense-name-error' : undefined}
                onChange={(event) => {
                  setName(event.target.value)
                  clearFieldError('name')
                }}
                placeholder="e.g. Team lunch"
                className={getInputClassName(Boolean(errors.name))}
              />
            </FormField>
          </div>

          <div className="lg:col-span-2">
            <FormField
              label="Amount"
              htmlFor="expense-amount"
              error={errors.amount}
              errorId="expense-amount-error"
            >
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-medium text-slate-400">
                  $
                </span>
                <input
                  id="expense-amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={
                    errors.amount ? 'expense-amount-error' : undefined
                  }
                  onChange={(event) => {
                    setAmount(event.target.value)
                    clearFieldError('amount')
                  }}
                  placeholder="0.00"
                  className={`${getInputClassName(Boolean(errors.amount))} pl-7 tabular-nums`}
                />
              </div>
            </FormField>
          </div>

          <div className="lg:col-span-3">
            <FormField label="Category" htmlFor="expense-category">
              <select
                id="expense-category"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as ExpenseCategory)
                }
                className={getInputClassName(false)}
              >
                {EXPENSE_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="lg:col-span-3">
            <FormField
              label="Date"
              htmlFor="expense-date"
              error={errors.date}
              errorId="expense-date-error"
            >
              <input
                id="expense-date"
                type="date"
                value={date}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'expense-date-error' : undefined}
                onChange={(event) => {
                  setDate(event.target.value)
                  clearFieldError('date')
                }}
                className={getInputClassName(Boolean(errors.date))}
              />
            </FormField>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          {isEditing ? (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancelEdit}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
          ) : null}

          <Button type="submit" className="w-full sm:w-auto">
            {isEditing ? 'Save Changes' : 'Add Expense'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
