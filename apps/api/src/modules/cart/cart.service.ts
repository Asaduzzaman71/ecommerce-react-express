import { db } from '../../config/database'
import { AppError } from '../../middleware/errorHandler'

const cartInclude = {
  items: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          imageUrl: true,
          slug: true,
          stock: true,
        },
      },
    },
  },
}

async function getOrCreateCart(userId: string) {
  return db.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: cartInclude,
  })
}

export async function getCart(userId: string) {
  const cart = await getOrCreateCart(userId)
  const subtotal = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)
  return { ...cart, subtotal, itemCount }
}

export async function addToCart(userId: string, productId: string, quantity: number) {
  const product = await db.product.findUnique({ where: { id: productId } })
  if (!product) throw new AppError('Product not found', 404)
  if (product.stock < quantity) throw new AppError('Insufficient stock', 400)

  const cart = await getOrCreateCart(userId)
  const existing = cart.items.find((i) => i.productId === productId)

  if (existing) {
    const newQty = existing.quantity + quantity
    if (product.stock < newQty) throw new AppError('Insufficient stock', 400)
    await db.cartItem.update({ where: { id: existing.id }, data: { quantity: newQty } })
  } else {
    await db.cartItem.create({ data: { cartId: cart.id, productId, quantity } })
  }

  return getCart(userId)
}

export async function updateCartItem(userId: string, itemId: string, quantity: number) {
  const item = await db.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
    include: { product: true },
  })
  if (!item) throw new AppError('Cart item not found', 404)
  if (item.product.stock < quantity) throw new AppError('Insufficient stock', 400)

  if (quantity === 0) {
    await db.cartItem.delete({ where: { id: itemId } })
  } else {
    await db.cartItem.update({ where: { id: itemId }, data: { quantity } })
  }

  return getCart(userId)
}

export async function removeCartItem(userId: string, itemId: string) {
  const item = await db.cartItem.findFirst({ where: { id: itemId, cart: { userId } } })
  if (!item) throw new AppError('Cart item not found', 404)
  await db.cartItem.delete({ where: { id: itemId } })
  return getCart(userId)
}

export async function clearCart(userId: string) {
  const cart = await db.cart.findUnique({ where: { userId } })
  if (cart) await db.cartItem.deleteMany({ where: { cartId: cart.id } })
  return getCart(userId)
}
