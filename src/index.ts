import 'dotenv/config';
import express from 'express';
import mechanicRoutes from './routes/mechanic.route';
import serviceOrderRoutes from './routes/serviceOrder.routes';
import vehicleRoutes from './routes/vehicle.routes';
import authRoutes from './routes/auth.routes';
import { notFoundMiddleware, errorMiddleware } from './middlewares/error.middleware';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Servidor de Taller Mecanico funcionando correctamente');
});

// Contrato OpenAPI en formato JSON crudo
app.get('/api-docs.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/auth', authRoutes)
app.use('/mechanics', mechanicRoutes);
app.use('/serviceOrders', serviceOrderRoutes);
app.use('/vehicles', vehicleRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});