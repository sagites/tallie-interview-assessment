import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Tallie Reservation API',
            version: '1.0.0',
            description: 'API for managing restaurant tables and reservations.',
        },
        servers: [{ url: 'http://localhost:3000' }],
        tags: [
            { name: 'Restaurants', description: 'Operations regarding restaurant management' },
            { name: 'Reservations', description: 'Booking logic' },
        ],
    },
    apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);