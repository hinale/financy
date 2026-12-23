type LogLevel = 'info' | 'error'

type LogContext = Record<string, string | number | boolean>

function writeLog(level: LogLevel, message: string, context: LogContext = {}): void {
  const payload = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...context,
  }

  process.stdout.write(`${JSON.stringify(payload)}\n`)
}

export const logger = {
  info(message: string, context?: LogContext): void {
    writeLog('info', message, context)
  },
  error(message: string, context?: LogContext): void {
    writeLog('error', message, context)
  },
}
