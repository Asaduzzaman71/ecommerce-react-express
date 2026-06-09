import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import * as service from './orders.service'
import { sendSuccess, sendCreated } from '../../utils/response'

const addressSchema = z.object({
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().min(1),
})

export async function getOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const orders = await service.getOrders(req.user!.userId)
    sendSuccess(res, orders)
  } catch (err) {
    next(err)
  }
}

export async function getOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await service.getOrder(req.user!.userId, req.params.id)
    sendSuccess(res, order)
  } catch (err) {
    next(err)
  }
}

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const { shippingAddress } = z.object({ shippingAddress: addressSchema }).parse(req.body)
    const order = await service.createOrder(req.user!.userId, shippingAddress)
    sendCreated(res, order, 'Order placed successfully')
  } catch (err) {
    next(err)
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = z
      .object({
        status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
      })
      .parse(req.body)
    const order = await service.updateOrderStatus(req.params.id, status)
    sendSuccess(res, order)
  } catch (err) {
    next(err)
  }
}
