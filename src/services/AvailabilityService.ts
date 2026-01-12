import { db } from '../db';
import { tables, reservations, restaurants } from '../db/schema';
import { and, eq, gte, lt, gt, notExists, asc } from 'drizzle-orm';

/**
 * Strategy: "Best Fit" Seating
 * We order by capacity ASC so we use the smallest possible table that fits the party.
 */
export const findAvailableTable = async (
  restaurantId: string,
  partySize: number,
  startTime: Date,
  endTime: Date
) => {
  return await db.query.tables.findFirst({
    where: (t) =>
      and(
        eq(t.restaurantId, restaurantId),
        gte(t.capacity, partySize),
        notExists(
          db
            .select()
            .from(reservations)
            .where(
              and(
                eq(reservations.tableId, t.id),
                lt(reservations.startTime, endTime),
                gt(reservations.endTime, startTime)
              )
            )
        )
      ),
    orderBy: [asc(tables.capacity)], 
  });
};

/**
 * Calculates all available 30-minute start times for a specific date
 */
export const calculateDailySlots = async (
  restaurantId: string,
  dateStr: string,
  partySize: number
) => {
  const restaurant = await db.query.restaurants.findFirst({
    where: eq(restaurants.id, restaurantId),
  });

  if (!restaurant) return [];

  const [openHour] = restaurant.opensAt.split(':').map(Number);
  const [closeHour] = restaurant.closesAt.split(':').map(Number);

  const availableSlots: string[] = [];
  const defaultDuration = 90;

  for (let h = openHour; h < closeHour; h++) {
    for (let m of [0, 30]) {
      const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      
      const slotStart = new Date(`${dateStr}T${timeStr}:00`);
      const slotEnd = new Date(slotStart.getTime() + defaultDuration * 60000);

      const table = await findAvailableTable(restaurantId, partySize, slotStart, slotEnd);
      
      if (table) {
        availableSlots.push(timeStr);
      }
    }
  }

  return availableSlots;
};