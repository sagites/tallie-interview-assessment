import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validators';
import * as ReservationController from '../controllers/ReservationControllers/index';

const router = Router();

// --- SCHEMAS ---

const createReservationSchema = z.object({
  body: z.object({
    restaurantId: z.string().uuid(),
    customerName: z.string().min(1, 'Name is required'),
    phone: z.string().min(10, 'Phone number required'),
    partySize: z.coerce.number().int().positive(),
    startTime: z.string().datetime(), // ISO 8601 string
    duration: z.coerce.number().int().min(30).max(180),
  }),
});

const availabilitySchema = z.object({
  query: z.object({
    restaurantId: z.string().uuid(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format YYYY-MM-DD'),
    partySize: z.coerce.number().int().positive(),
  }),
});

const getReservationsSchema = z.object({
  query: z.object({
    restaurantId: z.string().uuid(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format YYYY-MM-DD'),
  }),
});

// --- ROUTES ---

/**
 * @swagger
 * /reservations:
 *   post:
 *     summary: Create a new reservation
 *     tags: [Reservations]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateReservation'
 *     responses:
 *       201:
 *         description: Reservation confirmed
 *       409:
 *         description: No tables available (waitlist suggestion)
 */
router.post(
  '/',
  validate(createReservationSchema),
  ReservationController.createReservation
);

/**
 * @swagger
 * /reservations/availability:
 *   get:
 *     summary: Get available time slots for a specific date and party size
 *     tags: [Reservations]
 *     parameters:
 *       - in: query
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: partySize
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Available time slots returned
 */
router.get(
  '/availability',
  validate(availabilitySchema),
  ReservationController.getAvailableSlots
);

/**
 * @swagger
 * /reservations:
 *   get:
 *     summary: List all reservations for a specific date
 *     tags: [Reservations]
 *     parameters:
 *       - in: query
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: List of reservations
 */
router.get(
  '/',
  validate(getReservationsSchema),
  ReservationController.getReservations
);

export default router;
