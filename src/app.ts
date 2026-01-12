import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { globalErrorHandler } from './middlewares/errorHandler';
import { AppError } from './utils/AppError';

import restaurantRoutes from './routes/restaurantRoutes';
import reservationRoutes from './routes/reservationRoutes';

const app: Application = express();

app.use(cors());
app.use(express.json());

// Access this at http://localhost:3000/api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        status: 'success',
        message: 'Restaurant API is running 🚀',
        documentation: '/api-docs'
    });
});

app.use('/restaurants', restaurantRoutes);
app.use('/reservations', reservationRoutes);


app.all(/(.*)/, (req: Request, res: Response, next: NextFunction) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

export default app;