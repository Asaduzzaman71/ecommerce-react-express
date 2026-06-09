import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import * as service from './cart.service'
import { sendSuccess } from '../../utils/response'

export async function getCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await service.getCart(req.user!.userId)
    sendSuccess(res, cart)
  } catch (err) {
    next(err)
  }
}

export async function addToCart(req: Request, res: Response, next: NextFunction) {
  try {
    const { productId, quantity } = z
      .object({ productId: z.string(), quantity: z.number().int().positive() })
      .parse(req.body)
    const cart = await service.addToCart(req.user!.userId, productId, quantity)
    sendSuccess(res, cart)
  } catch (err) {
    next(err)
  }
}

export async function updateCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const { quantity } = z.object({ quantity: z.number().int().min(0) }).parse(req.body)
    const cart = await service.updateCartItem(req.user!.userId, req.params.itemId, quantity)
    sendSuccess(res, cart)
  } catch (err) {
    next(err)
  }
}

export async function removeCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await service.removeCartItem(req.user!.userId, req.params.itemId)
    sendSuccess(res, cart)
  } catch (err) {
    next(err)
  }
}

export async function clearCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await service.clearCart(req.user!.userId)
    sendSuccess(res, cart)
  } catch (err) {
    next(err)
  }
}
