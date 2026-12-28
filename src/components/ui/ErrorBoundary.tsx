import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { logger } from '../../utils/logger'
import { Button } from './Button'
import { Card } from './Card'

interface ErrorBoundaryProps {
  children: ReactNode
  scope?: string
  title?: string
  description?: string
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error('Uncaught UI rendering error', {
      scope: this.props.scope ?? 'App',
      error,
      details: { componentStack: info.componentStack },
    })
  }

  private handleReset = () => {
    this.setState({ hasError: false })
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children
    }

    const title = this.props.title ?? 'Something went wrong'
    const description =
      this.props.description ??
      'An unexpected error occurred while rendering this section.'

    return (
      <Card className="p-6 sm:p-7">
        <div
          role="alert"
          className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={this.handleReset}
            className="shrink-0"
          >
            Try again
          </Button>
        </div>
      </Card>
    )
  }
}
