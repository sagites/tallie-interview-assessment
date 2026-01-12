import { pgTable, uuid, text, integer, timestamp, unique, index, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const reservationStatusEnum = pgEnum('reservation_status', [
    'PENDING',
    'CONFIRMED',
    'CANCELLED',
    'COMPLETED'
]);

export const restaurants = pgTable('restaurants', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    opensAt: text('opens_at').notNull(), // "10:00"
    closesAt: text('closes_at').notNull(), // "22:00"
    totalTables: integer('total_tables').default(0),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
});

export const tables = pgTable('tables', {
    id: uuid('id').defaultRandom().primaryKey(),
    tableNumber: integer('table_number').notNull(),
    capacity: integer('capacity').notNull(),
    restaurantId: uuid('restaurant_id').references(() => restaurants.id, { onDelete: 'cascade' }).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
}, (t) => ({
    unq: unique().on(t.restaurantId, t.tableNumber),
}));

export const reservations = pgTable('reservations', {
    id: uuid('id').defaultRandom().primaryKey(),
    customer: text('customer_name').notNull(),
    phone: text('phone').notNull(),
    partySize: integer('party_size').notNull(),

    startTime: timestamp('start_time').notNull(),
    endTime: timestamp('end_time').notNull(),
    duration: integer('duration_minutes').notNull(),

    status: reservationStatusEnum('status').default('CONFIRMED'),

    tableId: uuid('table_id').references(() => tables.id).notNull(),

    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
    tableIdx: index('table_idx').on(table.tableId),
    timeIdx: index('time_idx').on(table.startTime, table.endTime),
}));

export const restaurantRelations = relations(restaurants, ({ many }) => ({
    tables: many(tables),
}));

export const tableRelations = relations(tables, ({ one, many }) => ({
    restaurant: one(restaurants, {
        fields: [tables.restaurantId],
        references: [restaurants.id],
    }),
    reservations: many(reservations),
}));

export const reservationRelations = relations(reservations, ({ one }) => ({
    table: one(tables, {
        fields: [reservations.tableId],
        references: [tables.id],
    }),
}));