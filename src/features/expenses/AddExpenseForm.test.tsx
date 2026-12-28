import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Expense } from '../../types/expense'
import { AddExpenseForm } from './AddExpenseForm'

describe('AddExpenseForm', () => {
  it('shows inline validation messages when required rules fail', async () => {
    const user = userEvent.setup()
    const onAddExpense = vi.fn()

    render(
      <AddExpenseForm
        editingExpense={null}
        onAddExpense={onAddExpense}
        onUpdateExpense={vi.fn()}
        onCancelEdit={vi.fn()}
      />,
    )

    const dateInput = screen.getByLabelText('Date')
    await user.clear(dateInput)
    await user.click(screen.getByRole('button', { name: 'Add Expense' }))

    expect(
      screen.getByText('Expense name cannot be empty.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Amount must be greater than zero.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Date is mandatory.')).toBeInTheDocument()

    expect(screen.getByLabelText('Expense Name')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByLabelText('Amount')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(onAddExpense).not.toHaveBeenCalled()
  })

  it('rejects non-positive amounts and clears field errors as user types', async () => {
    const user = userEvent.setup()
    const onAddExpense = vi.fn()

    render(
      <AddExpenseForm
        editingExpense={null}
        onAddExpense={onAddExpense}
        onUpdateExpense={vi.fn()}
        onCancelEdit={vi.fn()}
      />,
    )

    const nameInput = screen.getByLabelText('Expense Name')
    const amountInput = screen.getByLabelText('Amount')

    await user.type(nameInput, 'Coffee')
    await user.type(amountInput, '-5')
    await user.click(screen.getByRole('button', { name: 'Add Expense' }))

    expect(
      screen.getByText('Amount must be greater than zero.'),
    ).toBeInTheDocument()
    expect(onAddExpense).not.toHaveBeenCalled()

    await user.clear(amountInput)
    await user.type(amountInput, '4.50')
    expect(
      screen.queryByText('Amount must be greater than zero.'),
    ).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Category'), 'Food')
    await user.click(screen.getByRole('button', { name: 'Add Expense' }))

    expect(onAddExpense).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Coffee',
        amount: 4.5,
        category: 'Food',
      }),
    )
  })

  it('prepopulates values in edit mode and supports saving or cancelling', async () => {
    const user = userEvent.setup()
    const onUpdateExpense = vi.fn()
    const onCancelEdit = vi.fn()
    const editingExpense: Expense = {
      id: 'exp-42',
      name: 'Hotel',
      amount: 210,
      category: 'Travel',
      date: '2026-12-12',
    }

    render(
      <AddExpenseForm
        editingExpense={editingExpense}
        onAddExpense={vi.fn()}
        onUpdateExpense={onUpdateExpense}
        onCancelEdit={onCancelEdit}
      />,
    )

    expect(screen.getByText('Edit Expense')).toBeInTheDocument()
    expect(screen.getByLabelText('Expense Name')).toHaveValue('Hotel')
    expect(screen.getByLabelText('Amount')).toHaveValue(210)
    expect(screen.getByLabelText('Category')).toHaveValue('Travel')
    expect(screen.getByLabelText('Date')).toHaveValue('2026-12-12')

    await user.clear(screen.getByLabelText('Expense Name'))
    await user.type(screen.getByLabelText('Expense Name'), 'Airport Hotel')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(onUpdateExpense).toHaveBeenCalledWith('exp-42', {
      name: 'Airport Hotel',
      amount: 210,
      category: 'Travel',
      date: '2026-12-12',
    })

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancelEdit).toHaveBeenCalledTimes(1)
  })
})
