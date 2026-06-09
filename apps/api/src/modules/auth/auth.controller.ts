import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { registerUser, loginUser, refreshUserToken } from './auth.service'
import { sendSuccess, sendCreated } from '../../utils/response'
import { db } from '../../config/database'

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const body = registerSchema.parse(req.body)
    const result = await registerUser(body)
    sendCreated(res, result, 'Account created')
  } catch (err) {
    next(err)
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.parse(req.body)
    const result = await loginUser(body)
    sendSuccess(res, result, 'Login successful')
  } catch (err) {
    next(err)
  }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body)
    const tokens = await refreshUserToken(refreshToken)
    sendSuccess(res, { tokens })
  } catch (err) {
    next(err)
  }
}

export async function logout(_req: Request, res: Response) {
  sendSuccess(res, null, 'Logged out')
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await db.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
    })
    sendSuccess(res, user)
  } catch (err) {
    next(err)
  }
}
