import { Router } from 'express'
import { getOrders, getOrder, createOrder, updateOrderStatus } from './orders.controller'
import { authenticate, requireAdmin } from '../../middleware/authenticate'

export const ordersRouter = Router()

ordersRouter.use(authenticate)
ordersRouter.get('/', getOrders)
ordersRouter.get('/:id', getOrder)
ordersRouter.post('/', createOrder)
ordersRouter.patch('/:id/status', requireAdmin, updateOrderStatus)
