import { Router } from 'express'
import { getProfile, updateProfile } from './users.controller'
import { authenticate } from '../../middleware/authenticate'

export const usersRouter = Router()

usersRouter.use(authenticate)
usersRouter.get('/profile', getProfile)
usersRouter.patch('/profile', updateProfile)
