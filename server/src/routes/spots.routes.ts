import { Router } from 'express'
import * as conditionsController from '../controllers/conditions.controller.js'
import * as spotsController from '../controllers/spots.controller.js'

// Rutas de las zonas de pesca. Se montan en /api/v1/spots (ver app.ts)
export const spotsRouter = Router()

spotsRouter.get('/', spotsController.getAll)
spotsRouter.get('/:id', spotsController.getById)
spotsRouter.post('/', spotsController.create)
spotsRouter.patch('/:id', spotsController.update)
spotsRouter.delete('/:id', spotsController.remove)

// Condiciones meteorológicas de una zona
spotsRouter.get('/:id/conditions', conditionsController.getBySpot)
