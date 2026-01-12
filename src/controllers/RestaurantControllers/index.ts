import { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { restaurants, tables } from '../../db/schema';
import { AppError } from '../../utils/AppError';
import { sendResponse } from '../../utils/responseHandler';

export const createRestaurant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, opensAt, closesAt, totalTables } = req.body;

    const [newRestaurant] = await db
      .insert(restaurants)
      .values({
        name,
        opensAt,
        closesAt,
        totalTables,
      })
      .returning();

    sendResponse(res, 201, newRestaurant, 'Restaurant created successfully');
  } catch (error) {
    next(error);
  }
};

export const addTable = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { tableNumber, capacity } = req.body;

    const restaurantExists = await db.query.restaurants.findFirst({
      where: eq(restaurants.id, id),
    });

    if (!restaurantExists) {
      return next(new AppError('Restaurant not found', 404));
    }

    const [newTable] = await db
      .insert(tables)
      .values({
        restaurantId: id,
        tableNumber,
        capacity,
      })
      .returning();

    sendResponse(res, 201, newTable, 'Table added successfully');
  } catch (error: any) {
    if (error.code === '23505') {
      return next(new AppError('Table number already exists in this restaurant', 409));
    }
    next(error);
  }
};

export const getRestaurant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const restaurant = await db.query.restaurants.findFirst({
      where: eq(restaurants.id, id),
      with: {
        tables: true, // This fetches the related tables array
      },
    });

    if (!restaurant) {
      return next(new AppError('Restaurant not found', 404));
    }

    sendResponse(res, 200, restaurant, 'Restaurant details retrieved');
  } catch (error) {
    next(error);
  }
};