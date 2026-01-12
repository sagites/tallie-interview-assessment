import { Request, NextFunction } from 'express';
import { z } from 'zod';
import { AppError } from '../utils/AppError';

const createReservationSchema = z.object({
  body: z.object({
    restaurantId: z.string().uuid(),
    customerName: z.string().min(1),
    partySize: z.coerce.number().int().positive(),
    startTime: z.coerce.date(),
    duration: z.coerce.number().int().min(30).max(180),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const validate =
  <T extends z.ZodTypeAny>(schema: T) =>
  (req: Request, _res: any, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessage = error.issues
          .map((e) => `${e.path.join('.')}: ${e.message}`)
          .join(', ');
        next(new AppError(`Validation Error: ${errorMessage}`, 400));
      } else {
        next(error);
      }
    }
  };

export const validateReservation = validate(createReservationSchema);
