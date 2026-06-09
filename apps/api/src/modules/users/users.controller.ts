import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { db } from '../../config/database'
import { sendSuccess } from '../../utils/response'

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
}

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await db.user.findUnique({ where: { id: req.user!.userId }, select: userSelect })
    sendSuccess(res, user)
  } catch (err) {
    next(err)
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const data = z.object({ name: z.string().min(2).optional() }).parse(req.body)
    const user = await db.user.update({
      where: { id: req.user!.userId },
      data,
      select: userSelect,
    })
    sendSuccess(res, user)
  } catch (err) {
    next(err)
  }
}
