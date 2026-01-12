import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validators';
import * as RestaurantController from '../controllers/RestaurantControllers/index';

const router = Router();

const createRestaurantSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    opensAt: z.string().regex(/^\d{2}:\d{2}$/, 'Format must be HH:mm'),
    closesAt: z.string().regex(/^\d{2}:\d{2}$/, 'Format must be HH:mm'),
    totalTables: z.coerce.number().int().nonnegative().optional(),
  }),
});

const addTableSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid Restaurant ID'),
  }),
  body: z.object({
    tableNumber: z.coerce.number().int().positive(),
    capacity: z.coerce.number().int().positive(),
  }),
});

const getRestaurantSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid Restaurant ID'),
  }),
});


/**
 * @swagger
 * /restaurants:
 *   post:
 *     summary: Create a new restaurant
 *     tags: [Restaurants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - opensAt
 *               - closesAt
 *             properties:
 *               name:
 *                 type: string
 *               opensAt:
 *                 type: string
 *                 example: "10:00"
 *               closesAt:
 *                 type: string
 *                 example: "22:00"
 *               totalTables:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Restaurant created successfully
 */
router.post(
  '/',
  validate(createRestaurantSchema),
  RestaurantController.createRestaurant
);

/**
 * @swagger
 * /restaurants/{id}/tables:
 *   post:
 *     summary: Add a table to a restaurant
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tableNumber
 *               - capacity
 *             properties:
 *               tableNumber:
 *                 type: integer
 *               capacity:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Table added successfully
 *       409:
 *         description: Table number already exists
 */
router.post(
  '/:id/tables',
  validate(addTableSchema),
  RestaurantController.addTable
);

/**
 * @swagger
 * /restaurants/{id}:
 *   get:
 *     summary: Get restaurant details with available tables
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Restaurant details with tables list
 *       404:
 *         description: Restaurant not found
 */
router.get(
  '/:id',
  validate(getRestaurantSchema),
  RestaurantController.getRestaurant
);

export default router;
