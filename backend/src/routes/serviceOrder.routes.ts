import { Router } from 'express';
import {
  getAllServiceOrders,
  getServiceOrderById,
  createServiceOrder,
  updateServiceOrder,
  deleteServiceOrder,
  getMyServiceOrders,
} from '../controller/serviceOrder.controller';
import { requireAuth, requireRole } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { idParamSchema } from '../schemas/common.schema';
import { createServiceOrderSchema, updateServiceOrderSchema } from '../schemas/serviceOrder.schema';
import { paginationQuerySchema } from '../schemas/common.schema';

const router = Router();
const id = validate(idParamSchema, 'params');

/**
 * @swagger
 * /serviceOrders:
 *   get:
 *     tags:
 *       - ServiceOrders
 *     summary: Listar todas las órdenes de servicio
 *     description: Obtiene el listado paginado general de órdenes de servicio con soporte de búsqueda y cabecera X-Total-Count. Requiere token JWT válido.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Filtra por descripción, placa, propietario o mecánico
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *     responses:
 *       200:
 *         description: Lista de órdenes de servicio
 *         headers:
 *           X-Total-Count:
 *             schema:
 *               type: integer
 *             description: Total de registros que coinciden con el filtro
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ServiceOrder'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', requireAuth, validate(paginationQuerySchema, 'query'), getAllServiceOrders);

/**
 * @swagger
 * /serviceOrders/mios:
 *   get:
 *     tags:
 *       - ServiceOrders
 *     summary: Listar órdenes asignadas al usuario autenticado
 *     description: Retorna las órdenes vinculadas al usuario o mecánico autenticado. Requiere token JWT válido.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Órdenes del usuario autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ServiceOrder'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/mios', requireAuth, getMyServiceOrders);

/**
 * @swagger
 * /serviceOrders/{id}:
 *   get:
 *     tags:
 *       - ServiceOrders
 *     summary: Obtener una orden de servicio por ID
 *     description: Consulta una orden específica por su ID numérico. Requiere token JWT válido.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Orden encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServiceOrder'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', requireAuth, id, getServiceOrderById);

/**
 * @swagger
 * /serviceOrders:
 *   post:
 *     tags:
 *       - ServiceOrders
 *     summary: Crear una nueva orden de servicio
 *     description: Registra una orden de servicio en el taller. Requiere token JWT y rol ADMIN o MECHANIC.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateServiceOrderRequest'
 *     responses:
 *       201:
 *         description: Orden creada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServiceOrder'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.post('/', requireAuth, requireRole('ADMIN', 'MECHANIC'), validate(createServiceOrderSchema), createServiceOrder);

/**
 * @swagger
 * /serviceOrders/{id}:
 *   put:
 *     tags:
 *       - ServiceOrders
 *     summary: Actualizar una orden de servicio existente
 *     description: Actualiza datos o estado de una orden. Requiere rol ADMIN o MECHANIC (si el mecánico no es propietario, responde 403; si la orden está cerrada o la transición no es válida, responde 409).
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateServiceOrderRequest'
 *     responses:
 *       200:
 *         description: Orden actualizada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServiceOrder'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.put('/:id', requireAuth, requireRole('ADMIN', 'MECHANIC'), id, validate(updateServiceOrderSchema), updateServiceOrder);

/**
 * @swagger
 * /serviceOrders/{id}:
 *   delete:
 *     tags:
 *       - ServiceOrders
 *     summary: Eliminar una orden de servicio por ID
 *     description: Elimina una orden de servicio. Requiere token JWT y rol ADMIN.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       204:
 *         description: Orden eliminada correctamente
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', requireAuth, requireRole('ADMIN'), id, deleteServiceOrder);

export default router;