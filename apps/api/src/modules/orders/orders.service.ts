import { db } from '../../config/database'
import { AppError } from '../../middleware/errorHandler'
import type { Address, OrderStatus } from '@ecommerce/types'

const orderInclude = {
  items: {
    include: {
      product: {
        select: { id: true, name: true, imageUrl: true, slug: true },
      },
    },
  },
}

export async function getOrders(userId: string) {
  return db.order.findMany({
    where: { userId },
    include: orderInclude,
    orderBy: { createdAt: 'desc' },
  })
}

export async function getOrder(userId: string, orderId: string) {
  const order = await db.order.findFirst({
    where: { id: orderId, userId },
    include: orderInclude,
  })
  if (!order) throw new AppError('Order not found', 404)
  return order
}

export async function createOrder(userId: string, shippingAddress: Address) {
  const cart = await db.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  })

  if (!cart || cart.items.length === 0) throw new AppError('Cart is empty', 400)

  for (const item of cart.items) {
    if (item.product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${item.product.name}`, 400)
    }
  }

  const subtotal = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const shippingCost = subtotal >= 50 ? 0 : 9.99
  const total = subtotal + shippingCost

  const order = await db.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        userId,
        subtotal,
        shippingCost,
        total,
        shippingAddress,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: orderInclude,
    })

    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      })
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } })

    return newOrder
  })

  return order
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const order = await db.order.findUnique({ where: { id: orderId } })
  if (!order) throw new AppError('Order not found', 404)
  return db.order.update({ where: { id: orderId }, data: { status }, include: orderInclude })
}
