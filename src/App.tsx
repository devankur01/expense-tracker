import { Suspense, lazy, useState } from 'react'
import { Header } from './components/layout/Header'
import { Card } from './components/ui/Card'
import { ConfirmDialog } from './components/ui/ConfirmDialog'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { Toast } from './components/ui/Toast'
import { AddExpenseForm } from './features/expenses/AddExpenseForm'
import { AnalyticsDashboard } from './features/expenses/AnalyticsDashboard'
import { CategoryStats } from './features/expenses/CategoryStats'
import { ExpenseList } from './features/expenses/ExpenseList'
import { ExpenseTransfer } from './features/expenses/ExpenseTransfer'
import { useExpenseFilters } from './hooks/useExpenseFilters'
import { useExpenses } from './hooks/useExpenses'
import { useTheme } from './hooks/useTheme'
import type { Expense, NewExpenseInput } from './types/expense'
import { formatCurrency } from './utils/formatters'

const ExpenseCharts = lazy(() => import('./features/expenses/ExpenseCharts'))

function ChartsFallback() {
  return (
    <div
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      aria-label="Loading charts"
    >
      <Card className="h-96 animate-pulse p-6 sm:p-7">
        <span className="sr-only">Loading category chart</span>
      </Card>
      <Card className="h-96 animate-pulse p-6 sm:p-7">
        <span className="sr-only">Loading monthly trend chart</span>
      </Card>
    </div>
  )
}

export function App() {
  const {
    expenses,
    totalAmount,
    categoryStats,
    analytics,
    categoryChartData,
    monthlyTrend,
    lastDeletedExpense,
    addExpense,
    importExpenses,
    updateExpense,
    deleteExpense,
    undoDelete,
    dismissUndo,
    pauseUndoTimer,
    resumeUndoTimer,
  } = useExpenses()

  const {
    searchQuery,
    selectedCategory,
    filteredExpenses,
    isFiltered,
    setSearchQuery,
    setSelectedCategory,
    clearFilters,
  } = useExpenseFilters(expenses)

  const { isDark, toggleTheme } = useTheme()
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null)

  function handleUpdateExpense(id: string, input: NewExpenseInput) {
    updateExpense(id, input)
    setEditingExpense(null)
  }

  function handleConfirmDelete() {
    if (!expenseToDelete) return
    deleteExpense(expenseToDelete.id)
    if (editingExpense?.id === expenseToDelete.id) {
      setEditingExpense(null)
    }
    setExpenseToDelete(null)
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/70 via-slate-50 to-slate-50 py-8 transition-colors duration-300 dark:from-indigo-950/35 dark:via-slate-950 dark:to-slate-950 sm:py-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <Header
          totalAmount={totalAmount}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />
        <main className="flex flex-col gap-6 sm:gap-8">
          <ExpenseTransfer
            expenses={expenses}
            onImport={(inputs, mode) => {
              const summary = importExpenses(inputs, mode)
              if (mode === 'replace') {
                setEditingExpense(null)
              }
              return summary
            }}
          />
          <AddExpenseForm
            key={editingExpense?.id ?? 'new'}
            editingExpense={editingExpense}
            onAddExpense={addExpense}
            onUpdateExpense={handleUpdateExpense}
            onCancelEdit={() => setEditingExpense(null)}
          />
          <AnalyticsDashboard analytics={analytics} />
          <ErrorBoundary
            scope="ExpenseCharts"
            title="Charts unavailable"
            description="Unable to render spending charts right now. Your expense data is unaffected."
          >
            <Suspense fallback={<ChartsFallback />}>
              <ExpenseCharts
                categoryData={categoryChartData}
                monthlyTrend={monthlyTrend}
              />
            </Suspense>
          </ErrorBoundary>
          <CategoryStats stats={categoryStats} />
          <ExpenseList
            expenses={filteredExpenses}
            totalExpenseCount={expenses.length}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            isFiltered={isFiltered}
            editingExpenseId={editingExpense?.id}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
            onClearFilters={clearFilters}
            onEditRequest={setEditingExpense}
            onDeleteRequest={setExpenseToDelete}
          />
        </main>
      </div>

      <ConfirmDialog
        isOpen={expenseToDelete !== null}
        title="Delete expense?"
        description={
          expenseToDelete
            ? `Are you sure you want to delete "${expenseToDelete.name}" (${formatCurrency(expenseToDelete.amount)})?`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setExpenseToDelete(null)}
      />

      {lastDeletedExpense ? (
        <Toast
          message={`Deleted "${lastDeletedExpense.name}"`}
          actionLabel="Undo"
          onAction={undoDelete}
          onDismiss={dismissUndo}
          onPause={pauseUndoTimer}
          onResume={resumeUndoTimer}
        />
      ) : null}
    </div>
  )
}

export default App
