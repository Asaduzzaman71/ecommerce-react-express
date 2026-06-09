import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import * as service from './products.service'
import { sendSuccess, sendCreated } from '../../utils/response'

const filtersSchema = z.object({
  categoryId: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'newest', 'rating']).optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(12),
})

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string(),
  price: z.number().positive(),
  compareAtPrice: z.number().positive().optional(),
  stock: z.number().int().min(0),
  imageUrl: z.string().url(),
  images: z.array(z.string().url()).default([]),
  categoryId: z.string(),
  slug: z.string().min(2),
})

export async function getProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = filtersSchema.parse(req.query)
    const result = await service.getProducts(filters)
    sendSuccess(res, result)
  } catch (err) {
    next(err)
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await service.getProductBySlugOrId(req.params.slug)
    sendSuccess(res, product)
  } catch (err) {
    next(err)
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const data = z.object({ name: z.string().min(1), slug: z.string().min(1) }).parse(req.body)
    const category = await service.createCategory(data)
    sendCreated(res, category)
  } catch (err) {
    next(err)
  }
}

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await service.getCategories()
    sendSuccess(res, categories)
  } catch (err) {
    next(err)
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const data = productSchema.parse(req.body)
    const product = await service.createProduct(data)
    sendCreated(res, product)
  } catch (err) {
    next(err)
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const data = productSchema.partial().parse(req.body)
    const product = await service.updateProduct(req.params.id, data)
    sendSuccess(res, product)
  } catch (err) {
    next(err)
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteProduct(req.params.id)
    sendSuccess(res, null, 'Product deleted')
  } catch (err) {
    next(err)
  }
}
