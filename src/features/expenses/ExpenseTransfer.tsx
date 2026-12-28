import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import type { Expense, NewExpenseInput } from '../../types/expense'
import {
  expensesToCsv,
  formatCsvImportFeedback,
  parseExpenseCsv,
} from '../../utils/csv'
import type { CsvParseResult } from '../../utils/csv'
import { downloadTextFile } from '../../utils/download'
import type { ExpenseImportMode } from '../../utils/expenseImport'
import { getTodayIsoDate } from '../../utils/formatters'

interface ExpenseTransferProps {
  expenses: readonly Expense[]
  onImport: (
    expenses: readonly NewExpenseInput[],
    mode: ExpenseImportMode,
  ) => { added: number; skippedDuplicates: number }
}

export function ExpenseTransfer({ expenses, onImport }: ExpenseTransferProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<ExpenseImportMode>('merge')
  const [isReading, setIsReading] = useState(false)
  const [pendingReplace, setPendingReplace] = useState<CsvParseResult | null>(
    null,
  )
  const [feedback, setFeedback] = useState<{
    summary: string
    details: string[]
  } | null>(null)

  function handleExport() {
    downloadTextFile(
      `expenses-${getTodayIsoDate()}.csv`,
      expensesToCsv(expenses),
      'text/csv;charset=utf-8',
    )
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setIsReading(true)
    try {
      const parsed = parseExpenseCsv(await file.text())
      if (parsed.expenses.length === 0) {
        setFeedback(
          formatCsvImportFeedback({
            added: 0,
            skippedDuplicates: 0,
            issues: parsed.issues,
            notices: parsed.notices,
          }),
        )
        return
      }

      if (mode === 'replace') {
        setPendingReplace(parsed)
        return
      }

      applyParsed(parsed, 'merge')
    } catch {
      setFeedback({
        summary: 'That file could not be read.',
        details: [],
      })
    } finally {
      setIsReading(false)
    }
  }

  function applyParsed(parsed: CsvParseResult, importMode: ExpenseImportMode) {
    const imported = onImport(parsed.expenses, importMode)
    setFeedback(
      formatCsvImportFeedback({
        added: imported.added,
        skippedDuplicates: imported.skippedDuplicates,
        issues: parsed.issues,
        notices: parsed.notices,
      }),
    )
  }

  function handleConfirmReplace() {
    if (!pendingReplace) return
    applyParsed(pendingReplace, 'replace')
    setPendingReplace(null)
  }

  const replaceCount = pendingReplace?.expenses.length ?? 0

  return (
    <section aria-label="Import and export">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Import & export
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Download every expense as a spreadsheet, or bring rows in with
              columns named name, amount, category, and date. Dates can be
              YYYY-MM-DD or M/D/YYYY.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={handleExport}
              disabled={expenses.length === 0}
            >
              Export CSV
            </Button>
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={isReading}
            >
              {isReading ? 'Reading…' : 'Import CSV'}
            </Button>
            <input
              ref={fileInputRef}
              id="expense-csv-file"
              type="file"
              accept=".csv,text/csv"
              aria-label="Import CSV file"
              className="sr-only"
              onChange={handleFileChange}
            />
          </div>
        </div>

        <fieldset className="mt-4">
          <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            When importing
          </legend>
          <div className="mt-2 flex flex-wrap gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="radio"
                name="expense-import-mode"
                value="merge"
                checked={mode === 'merge'}
                onChange={() => setMode('merge')}
                className="accent-indigo-600"
              />
              Add to existing
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="radio"
                name="expense-import-mode"
                value="replace"
                checked={mode === 'replace'}
                onChange={() => setMode('replace')}
                className="accent-indigo-600"
              />
              Replace all
            </label>
          </div>
        </fieldset>

        {feedback ? (
          <div
            role="status"
            aria-label="Import result"
            className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 text-sm text-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
          >
            <p className="font-medium">{feedback.summary}</p>
            {feedback.details.length > 0 ? (
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-500 dark:text-slate-400">
                {feedback.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </Card>

      <ConfirmDialog
        isOpen={pendingReplace !== null}
        title="Replace all expenses?"
        description={
          pendingReplace
            ? `This removes the expenses you have now and imports ${replaceCount} from the file.${
                pendingReplace.issues.length > 0
                  ? ` ${pendingReplace.issues.length} invalid rows will be left out.`
                  : ''
              }`
            : ''
        }
        confirmLabel="Replace and import"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmReplace}
        onCancel={() => setPendingReplace(null)}
      />
    </section>
  )
}
