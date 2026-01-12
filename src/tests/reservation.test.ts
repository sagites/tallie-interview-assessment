import request from 'supertest';
import app from '../app';
import { db } from '../db';
import { restaurants, tables, reservations } from '../db/schema';
import { sql } from 'drizzle-orm';

beforeAll(async () => {
    await db.execute(sql.raw('TRUNCATE TABLE "reservations", "tables", "restaurants" CASCADE'));
});

afterAll(async () => {

});

describe('Restaurant Reservation System', () => {
    let restaurantId: string;

    it('should create a restaurant and tables', async () => {
        const res = await request(app).post('/restaurants').send({
            name: "Test Bistro",
            opensAt: "10:00",
            closesAt: "22:00",
            totalTables: 5
        });

        expect(res.status).toBe(201);
        restaurantId = res.body.data.id;

        await request(app).post(`/restaurants/${restaurantId}/tables`).send({
            tableNumber: 1,
            capacity: 4
        });

        await request(app).post(`/restaurants/${restaurantId}/tables`).send({
            tableNumber: 2,
            capacity: 2
        });
    });

    it('should create a valid reservation (7 PM for 2 hours)', async () => {
        const response = await request(app).post('/reservations').send({
            restaurantId,
            customerName: "John Doe",
            phone: "1234567890",
            partySize: 4,
            startTime: "2026-01-20T19:00:00Z",
            duration: 120
        });

        expect(response.status).toBe(201);
        expect(response.body.data.customer).toBe("John Doe");
         expect(response.body.data.status).toBe("CONFIRMED");
    });

    it('should fail when booking an overlapping slot (8 PM - Overlaps with 7-9 PM)', async () => {
        const response = await request(app).post('/reservations').send({
            restaurantId,
            customerName: "Jane Smith",
            phone: "0987654321",
            partySize: 4,
            startTime: "2026-01-20T20:00:00Z",
            duration: 120
        });

        expect(response.status).toBe(409);
        expect(response.body.message).toMatch(/No tables available/i);
    });

    it('should fail if party size exceeds table capacity (Party of 6 vs Table of 4)', async () => {
        const response = await request(app).post('/reservations').send({
            restaurantId,
            customerName: "Big Group",
            phone: "1112223333",
            partySize: 6,
            startTime: "2026-01-21T12:00:00Z",
            duration: 60
        });

        expect(response.status).toBe(409);
        expect(response.body.message).toMatch(/No tables available/i);
    });

    it('should fail if booking is outside operating hours (11 PM)', async () => {
        const response = await request(app).post('/reservations').send({
            restaurantId,
            customerName: "Late Owl",
            phone: "5555555555",
            partySize: 2,
            startTime: "2026-01-21T23:00:00Z",
            duration: 60
        });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/closed/i);
    });
});