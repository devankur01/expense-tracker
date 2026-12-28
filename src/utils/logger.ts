export type LogLevel = 'info' | 'warn' | 'error'

interface LogContext {
  scope: string
  error?: unknown
  details?: Record<string, unknown>
}

function formatMessage(level: LogLevel, message: string, context: LogContext) {
  return {
    timestamp: new Date().toISOString(),
    level,
    scope: context.scope,
    message,
    ...(context.details ? { details: context.details } : {}),
    ...(context.error !== undefined ? { error: context.error } : {}),
  }
}

export const logger = {
  info(message: string, context: LogContext): void {
    if (import.meta.env.DEV) {
      console.info(formatMessage('info', message, context))
    }
  },
  warn(message: string, context: LogContext): void {
    console.warn(formatMessage('warn', message, context))
  },
  error(message: string, context: LogContext): void {
    console.error(formatMessage('error', message, context))
  },
}
