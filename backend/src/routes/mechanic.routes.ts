import { Router } from 'express';
import {
  getAllMechanics,
  getMechanicById,
  createMechanic,
  updateMechanic,
  deleteMechanic,
} from '../controller/mechanic.controller';
import { requireAuth, requireRole } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { idParamSchema } from '../schemas/common.schema';
import {
  createMechanicSchema,
  updateMechanicSchema,
} from '../schemas/mechanic.schema';
import { paginationQuerySchema } from '../schemas/common.schema';

const router = Router();
const id = validate(idParamSchema, 'params');

/**
 * @swagger
 * /mechanics:
 *   get:
 *     tags:
 *       - Mechanics
 *     summary: Listar mecánicos del taller
 *     description: Obtiene el listado paginado de mecánicos registrados con soporte de búsqueda y cabecera X-Total-Count.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Filtra por nombre, especialidad o correo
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
 *         description: Lista de mecánicos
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
 *                 $ref: '#/components/schemas/Mechanic'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.get('/', validate(paginationQuerySchema, 'query'), getAllMechanics);

/**
 * @swagger
 * /mechanics/{id}:
 *   get:
 *     tags:
 *       - Mechanics
 *     summary: Obtener un mecánico por ID
 *     description: Consulta el detalle de un mecánico por su ID numérico.
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       200:
 *         description: Mecánico encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mechanic'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', id, getMechanicById);

/**
 * @swagger
 * /mechanics:
 *   post:
 *     tags:
 *       - Mechanics
 *     summary: Registrar un nuevo mecánico
 *     description: Crea un registro de mecánico en el taller. Requiere token JWT y rol ADMIN.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMechanicRequest'
 *     responses:
 *       201:
 *         description: Mecánico creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mechanic'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 */
router.post('/', requireAuth, requireRole('ADMIN'), validate(createMechanicSchema), createMechanic);

/**
 * @swagger
 * /mechanics/{id}:
 *   put:
 *     tags:
 *       - Mechanics
 *     summary: Actualizar un mecánico existente
 *     description: Modifica los datos de un mecánico por su ID. Requiere token JWT y rol ADMIN.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMechanicRequest'
 *     responses:
 *       200:
 *         description: Mecánico actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mechanic'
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
router.put('/:id', requireAuth, requireRole('ADMIN'), id, validate(updateMechanicSchema), updateMechanic);

/**
 * @swagger
 * /mechanics/{id}:
 *   delete:
 *     tags:
 *       - Mechanics
 *     summary: Eliminar un mecánico por ID
 *     description: Elimina un mecánico del taller. Requiere token JWT y rol ADMIN.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/IdParam'
 *     responses:
 *       204:
 *         description: Mecánico eliminado correctamente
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
router.delete('/:id', requireAuth, requireRole('ADMIN'), id, deleteMechanic);

export default router;