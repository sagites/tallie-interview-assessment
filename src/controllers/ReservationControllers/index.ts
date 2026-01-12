import { Request, Response, NextFunction } from 'express';
import { db } from '../../db';
import { reservations, restaurants } from '../../db/schema';
import { eq, and, sql, gte, lte } from 'drizzle-orm';
import { AppError } from '../../utils/AppError';
import { sendResponse } from '../../utils/responseHandler';
import { findAvailableTable, calculateDailySlots } from '../../services/AvailabilityService';

const sendConfirmation = (method: 'EMAIL' | 'SMS', contact: string, details: any) => {
  console.log(`[${method} SENT] To: ${contact}`);
  console.log(`Body: Confirmed table for ${details.partySize} people at ${details.startTime}`);
};

const isPeakHour = (date: Date) => {
  const hour = date.getHours();
  return hour >= 18 && hour <= 21;
};


export const createReservation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId, customerName, phone, partySize, startTime } = req.body;
    let { duration } = req.body;

    const start = new Date(startTime);

    const restaurant = await db.query.restaurants.findFirst({
      where: eq(restaurants.id, restaurantId),
    });

    if (!restaurant) return next(new AppError('Restaurant not found', 404));

    const reqTimeStr = start.toTimeString().slice(0, 5);
    if (reqTimeStr < restaurant.opensAt || reqTimeStr >= restaurant.closesAt) {
      return next(new AppError('Restaurant is closed at this time', 400));
    }

    if (isPeakHour(start) && duration > 90) {
      duration = 90;
    }

    const end = new Date(start.getTime() + duration * 60000);

    const table = await findAvailableTable(restaurantId, partySize, start, end);

    if (!table) {
      return next(new AppError('No tables available. Would you like to join the waitlist?', 409));
    }

    const [newReservation] = await db
      .insert(reservations)
      .values({
        tableId: table.id,
        customer: customerName,
        phone,
        partySize,
        startTime: start,
        endTime: end,
        duration,
        status: 'CONFIRMED',
      } as any)
      .returning();

    sendConfirmation('SMS', phone, { partySize, startTime: start });

    sendResponse(res, 201, newReservation, 'Reservation confirmed');
  } catch (error) {
    next(error);
  }
};

export const getAvailableSlots = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId, date, partySize } = req.query;

    const slots = await calculateDailySlots(
      restaurantId as string,
      date as string,
      Number(partySize)
    );

    sendResponse(res, 200, { date, slots }, 'Available time slots retrieved');
  } catch (error) {
    next(error);
  }
};

export const getReservations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { restaurantId, date } = req.query;

    const dayStart = new Date(`${date}T00:00:00`);
    const dayEnd = new Date(`${date}T23:59:59`);

    const restaurantReservations = await db.query.restaurants.findFirst({
      where: eq(restaurants.id, restaurantId as string),
      with: {
        tables: {
          with: {
            reservations: {
              where: (r) => and(
                gte(r.startTime, dayStart),
                lte(r.startTime, dayEnd)
              )
            }
          }
        }
      }
    });

    if (!restaurantReservations) return next(new AppError('Restaurant not found', 404));

    const allReservations = restaurantReservations.tables.flatMap(t => t.reservations);

    sendResponse(res, 200, allReservations, `Found ${allReservations.length} reservations`);
  } catch (error) {
    next(error);
  }
};