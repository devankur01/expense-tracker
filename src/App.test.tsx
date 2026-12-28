import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

async function addExpenseViaForm(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  amount: string,
  category: string,
) {
  await user.type(screen.getByLabelText('Expense Name'), name)
  await user.type(screen.getByLabelText('Amount'), amount)
  await user.selectOptions(screen.getByLabelText('Category'), category)
  await user.click(screen.getByRole('button', { name: 'Add Expense' }))
}

describe('Expense Tracker App flows', () => {
  it('renders empty state safely and persists added expenses across reload', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    expect(screen.getAllByText('No expenses yet').length).toBeGreaterThan(0)
    expect(screen.queryByText(/undefined/i)).not.toBeInTheDocument()

    await addExpenseViaForm(user, 'Groceries', '64.25', 'Food')

    expect(screen.getByText('Groceries')).toBeInTheDocument()
    expect(screen.getAllByText('$64.25').length).toBeGreaterThan(0)

    unmount()
    render(<App />)

    expect(screen.getByText('Groceries')).toBeInTheDocument()
    expect(screen.getAllByText('$64.25').length).toBeGreaterThan(0)
  })

  it('filters expenses by search query and category pills, with clear filters empty state', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addExpenseViaForm(user, 'Dinner', '40', 'Food')
    await addExpenseViaForm(user, 'Subway Pass', '30', 'Travel')

    const filterGroup = screen.getByRole('group', {
      name: 'Filter expenses by category',
    })
    await user.click(within(filterGroup).getByRole('button', { name: 'Travel' }))

    expect(screen.getByText('Subway Pass')).toBeInTheDocument()
    expect(screen.queryByText('Dinner')).not.toBeInTheDocument()

    const searchInput = screen.getByLabelText('Search expenses by name')
    await user.type(searchInput, 'nonexistent')

    expect(screen.getByText('No matching expenses')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.getByText('Dinner')).toBeInTheDocument()
    expect(screen.getByText('Subway Pass')).toBeInTheDocument()
  })

  it('supports editing an existing expense inline via the reused form', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addExpenseViaForm(user, 'Headphones', '100', 'Shopping')

    await user.click(screen.getByRole('button', { name: 'Edit Headphones' }))

    const nameInput = screen.getByLabelText('Expense Name')
    const amountInput = screen.getByLabelText('Amount')
    await user.clear(nameInput)
    await user.type(nameInput, 'Studio Headphones')
    await user.clear(amountInput)
    await user.type(amountInput, '150')

    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(screen.getByText('Studio Headphones')).toBeInTheDocument()
    expect(screen.queryByText('Headphones')).not.toBeInTheDocument()
    expect(screen.getAllByText('$150.00').length).toBeGreaterThan(0)
  })

  it('confirms deletion in modal, updates state immediately, and supports undo', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addExpenseViaForm(user, 'Movie Night', '25', 'Entertainment')

    await user.click(screen.getByRole('button', { name: 'Delete Movie Night' }))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Movie Night')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete Movie Night' }))
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }),
    )

    expect(screen.queryByText('Movie Night')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Deleted "Movie Night"',
    )

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByText('Movie Night')).toBeInTheDocument()
  })

  it('exports the full ledger and imports new CSV rows without duplicating matches', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:expenses')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    render(<App />)

    expect(screen.getByRole('button', { name: 'Export CSV' })).toBeDisabled()
    await addExpenseViaForm(user, 'Groceries', '64.25', 'Food')

    const date = (screen.getByLabelText('Date') as HTMLInputElement).value
    await user.click(screen.getByRole('button', { name: 'Export CSV' }))

    const blob = createObjectURL.mock.calls[0]?.[0]
    expect(blob).toBeInstanceOf(Blob)
    const csv = await (blob as Blob).text()
    expect(csv).toContain('Groceries,64.25,Food')

    const file = new File(
      [
        [
          'name,amount,category,date',
          'Coffee,4.50,Food,2026-12-01',
          `Groceries,64.25,Food,${date}`,
          'Nope,5,Unknown,2026-12-01',
        ].join('\n'),
      ],
      'expenses.csv',
      { type: 'text/csv' },
    )

    await user.upload(screen.getByLabelText('Import CSV file'), file)

    expect(screen.getByText('Coffee')).toBeInTheDocument()
    expect(screen.getAllByText('Groceries')).toHaveLength(1)
    const result = screen.getByRole('status', { name: 'Import result' })
    expect(result).toHaveTextContent('Imported 1 expense')
    expect(result).toHaveTextContent('Skipped 1 duplicate')
    expect(result).toHaveTextContent('1 row could not be read')
    expect(result).toHaveTextContent('Category must be one of')
  })

  it('replaces every expense after confirmation', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addExpenseViaForm(user, 'Groceries', '20', 'Food')
    await user.click(screen.getByRole('radio', { name: 'Replace all' }))

    const file = new File(
      ['name,amount,category,date\nRent,900,Bills,2026-12-01\n'],
      'replace.csv',
      { type: 'text/csv' },
    )
    await user.upload(screen.getByLabelText('Import CSV file'), file)

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent('Replace all expenses?')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Groceries')).toBeInTheDocument()
    expect(screen.queryByText('Rent')).not.toBeInTheDocument()

    await user.upload(screen.getByLabelText('Import CSV file'), file)
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Replace and import',
      }),
    )

    expect(screen.queryByText('Groceries')).not.toBeInTheDocument()
    expect(screen.getByText('Rent')).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Import result' })).toHaveTextContent(
      'Imported 1 expense',
    )
  })
})
