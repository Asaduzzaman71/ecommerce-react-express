import { Router } from 'express'
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
} from './products.controller'
import { authenticate, requireAdmin } from '../../middleware/authenticate'

export const productsRouter = Router()

productsRouter.get('/', getProducts)
productsRouter.get('/categories', getCategories)
productsRouter.post('/categories', authenticate, requireAdmin, createCategory)
productsRouter.get('/:slug', getProduct)
productsRouter.post('/', authenticate, requireAdmin, createProduct)
productsRouter.patch('/:id', authenticate, requireAdmin, updateProduct)
productsRouter.delete('/:id', authenticate, requireAdmin, deleteProduct)
