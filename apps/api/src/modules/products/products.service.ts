import { db } from '../../config/database'
import { AppError } from '../../middleware/errorHandler'
import type { ProductFilters } from '@ecommerce/types'

const productSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  compareAtPrice: true,
  stock: true,
  imageUrl: true,
  images: true,
  slug: true,
  rating: true,
  reviewCount: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  categoryId: true,
}

export async function getProducts(filters: ProductFilters) {
  const { categoryId, minPrice, maxPrice, search, sortBy = 'newest', page = 1, limit = 12 } = filters

  const where = {
    ...(categoryId && { categoryId }),
    ...(minPrice !== undefined || maxPrice !== undefined
      ? { price: { gte: minPrice, lte: maxPrice } }
      : {}),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
      ],
    }),
  }

  const orderBy =
    sortBy === 'price_asc'
      ? { price: 'asc' as const }
      : sortBy === 'price_desc'
        ? { price: 'desc' as const }
        : sortBy === 'rating'
          ? { rating: 'desc' as const }
          : { createdAt: 'desc' as const }

  const [data, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: productSelect,
    }),
    db.product.count({ where }),
  ])

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function getProductBySlugOrId(slugOrId: string) {
  const product = await db.product.findFirst({
    where: { OR: [{ slug: slugOrId }, { id: slugOrId }] },
    select: productSelect,
  })
  if (!product) throw new AppError('Product not found', 404)
  return product
}

export async function getCategories() {
  return db.category.findMany({ orderBy: { name: 'asc' } })
}

export async function createCategory(data: { name: string; slug: string }) {
  const existing = await db.category.findUnique({ where: { slug: data.slug } })
  if (existing) throw new AppError('Slug already exists', 409)
  return db.category.create({ data })
}

export async function createProduct(data: {
  name: string
  description: string
  price: number
  compareAtPrice?: number
  stock: number
  imageUrl: string
  images?: string[]
  categoryId: string
  slug: string
}) {
  return db.product.create({ data, select: productSelect })
}

export async function updateProduct(id: string, data: Partial<ReturnType<typeof createProduct>>) {
  const product = await db.product.findUnique({ where: { id } })
  if (!product) throw new AppError('Product not found', 404)
  return db.product.update({ where: { id }, data, select: productSelect })
}

export async function deleteProduct(id: string) {
  const product = await db.product.findUnique({ where: { id } })
  if (!product) throw new AppError('Product not found', 404)
  return db.product.delete({ where: { id } })
}
