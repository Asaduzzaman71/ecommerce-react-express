import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { env } from './config/env'
import { errorHandler } from './middleware/errorHandler'
import { authRouter } from './modules/auth/auth.router'
import { productsRouter } from './modules/products/products.router'
import { cartRouter } from './modules/cart/cart.router'
import { ordersRouter } from './modules/orders/orders.router'
import { usersRouter } from './modules/users/users.router'

export const app = express()

app.use(helmet())
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))
app.use(express.json())
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }))

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRouter)
app.use('/api/products', productsRouter)
app.use('/api/cart', cartRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/users', usersRouter)

app.use(errorHandler)
