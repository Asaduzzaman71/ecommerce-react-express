import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from '../../config/database'
import { env } from '../../config/env'
import { AppError } from '../../middleware/errorHandler'
import type { LoginRequest, RegisterRequest } from '@ecommerce/types'

function signTokens(userId: string, email: string, role: string) {
  const accessToken = jwt.sign({ userId, email, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  })
  const refreshToken = jwt.sign({ userId, email, role }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  })
  return { accessToken, refreshToken }
}

export async function registerUser(body: RegisterRequest) {
  const existing = await db.user.findUnique({ where: { email: body.email } })
  if (existing) throw new AppError('Email already in use', 409)

  const passwordHash = await bcrypt.hash(body.password, 12)
  const user = await db.user.create({
    data: { name: body.name, email: body.email, passwordHash },
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
  })

  const tokens = signTokens(user.id, user.email, user.role)
  return { user, tokens }
}

export async function loginUser(body: LoginRequest) {
  const user = await db.user.findUnique({ where: { email: body.email } })
  if (!user) throw new AppError('Invalid credentials', 401)

  const valid = await bcrypt.compare(body.password, user.passwordHash)
  if (!valid) throw new AppError('Invalid credentials', 401)

  const tokens = signTokens(user.id, user.email, user.role)
  const { passwordHash: _, ...safeUser } = user
  return { user: safeUser, tokens }
}

export async function refreshUserToken(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as {
      userId: string
      email: string
      role: string
    }
    return signTokens(payload.userId, payload.email, payload.role)
  } catch {
    throw new AppError('Invalid refresh token', 401)
  }
}
