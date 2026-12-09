import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger';
import { paginationQuerySchema } from './schemas/common.schema';
import { validate } from './middlewares/validate.middleware';
import { notFoundMiddleware, errorMiddleware } from './middlewares/error.middleware';
import { allowedOrigins } from './lib/origins';

import authRoutes from './routes/auth.routes';
import mechanicRoutes from './routes/mechanic.routes';
import vehicleRoutes from './routes/vehicle.routes';
import serviceOrderRoutes from './routes/serviceOrder.routes';

const app = express();

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins(),
    exposedHeaders: ['X-Total-Count'],
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/', (_req, res) => {
  res.send('Servidor de Taller Mecanico funcionando correctamente');
});

// Contrato OpenAPI en formato JSON crudo
app.get('/api-docs.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/auth', authRoutes);

// Validación de query (search, page, limit) en listados GET /
app.get('/mechanics', validate(paginationQuerySchema, 'query'));
app.use('/mechanics', mechanicRoutes);

app.get('/vehicles', validate(paginationQuerySchema, 'query'));
app.use('/vehicles', vehicleRoutes);

app.get('/serviceOrders', validate(paginationQuerySchema, 'query'));
app.use('/serviceOrders', serviceOrderRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export { app };
export default app;