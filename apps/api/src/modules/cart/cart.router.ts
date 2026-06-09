import { Router } from 'express'
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart } from './cart.controller'
import { authenticate } from '../../middleware/authenticate'

export const cartRouter = Router()

cartRouter.use(authenticate)
cartRouter.get('/', getCart)
cartRouter.post('/items', addToCart)
cartRouter.patch('/items/:itemId', updateCartItem)
cartRouter.delete('/items/:itemId', removeCartItem)
cartRouter.delete('/', clearCart)
