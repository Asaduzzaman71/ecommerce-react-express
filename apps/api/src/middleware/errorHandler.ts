import type { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 400
  ) {
    super(message)
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const errors: Record<string, string[]> = {}
    for (const issue of err.issues) {
      const key = issue.path.join('.')
      errors[key] = [...(errors[key] ?? []), issue.message]
    }
    return res.status(422).json({ message: 'Validation failed', errors, statusCode: 422 })
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message, statusCode: err.statusCode })
  }

  console.error(err)
  return res.status(500).json({ message: 'Internal server error', statusCode: 500 })
}
