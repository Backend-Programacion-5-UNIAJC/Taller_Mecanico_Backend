import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { cleanDatabase, newAdmin, newClient, newMechanic } from '../helpers';

beforeEach(cleanDatabase);
afterAll(() => prisma.$disconnect());

describe('Integracion /serviceOrders', () => {
  it('flujo completo de transiciones: PENDING -> IN_PROGRESS -> COMPLETED y bloqueo 409 al reabrir', async () => {
    const { token: mechToken, mechanicId } = await newMechanic('mario@test.com');
    const vehicle = await prisma.vehicle.create({
      data: { plate: 'TEST-01', brand: 'Mazda', model: '3', ownerName: 'Cliente 1' },
    });

    const created = await request(app)
      .post('/serviceOrders')
      .set('Authorization', `Bearer ${mechToken}`)
      .send({
        vehicleId: vehicle.id,
        mechanicId,
        description: 'Revision general de motor',
      });

    expect(created.status).toBe(201);
    const orderId = created.body.id;

    // Salto invalido PENDING -> COMPLETED debe dar 409
    const invalidJump = await request(app)
      .put(`/serviceOrders/${orderId}`)
      .set('Authorization', `Bearer ${mechToken}`)
      .send({ status: 'COMPLETED' });
    expect(invalidJump.status).toBe(409);
    expect(invalidJump.body.error.code).toBe('INVALID_STATUS_TRANSITION');

    // Transicion valida PENDING -> IN_PROGRESS
    const inProgress = await request(app)
      .put(`/serviceOrders/${orderId}`)
      .set('Authorization', `Bearer ${mechToken}`)
      .send({ status: 'IN_PROGRESS' });
    expect(inProgress.status).toBe(200);
    expect(inProgress.body.status).toBe('IN_PROGRESS');

    // Transicion valida IN_PROGRESS -> COMPLETED
    const completed = await request(app)
      .put(`/serviceOrders/${orderId}`)
      .set('Authorization', `Bearer ${mechToken}`)
      .send({ status: 'COMPLETED' });
    expect(completed.status).toBe(200);
    expect(completed.body.status).toBe('COMPLETED');

    // Intentar modificar una orden COMPLETED debe dar 409 ORDER_CLOSED
    const reopen = await request(app)
      .put(`/serviceOrders/${orderId}`)
      .set('Authorization', `Bearer ${mechToken}`)
      .send({ status: 'IN_PROGRESS' });
    expect(reopen.status).toBe(409);
    expect(reopen.body.error.code).toBe('ORDER_CLOSED');
  });

  it('autorizacion cruzada (403): un mecanico no puede modificar la orden asignada a otro mecanico', async () => {
    const mario = await newMechanic('mario@test.com');
    const luis = await newMechanic('luis@test.com');
    const vehicle = await prisma.vehicle.create({
      data: { plate: 'TEST-02', brand: 'Toyota', model: 'Corolla', ownerName: 'Cliente 2' },
    });

    const created = await request(app)
      .post('/serviceOrders')
      .set('Authorization', `Bearer ${mario.token}`)
      .send({
        vehicleId: vehicle.id,
        mechanicId: mario.mechanicId,
        description: 'Cambio de pastillas de freno',
      });

    const forbidden = await request(app)
      .put(`/serviceOrders/${created.body.id}`)
      .set('Authorization', `Bearer ${luis.token}`)
      .send({ status: 'IN_PROGRESS' });

    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error.code).toBe('NOT_SERVICE_ORDER_OWNER');
  });

  it('responde 401 sin token, 403 para rol CLIENT y 404 cuando la orden no existe', async () => {
    const clientToken = await newClient('cliente@test.com');
    const adminToken = await newAdmin('admin@test.com');

    const noToken = await request(app).post('/serviceOrders').send({
      vehicleId: 1,
      description: 'Sin token',
    });
    expect(noToken.status).toBe(401);

    const clientForbidden = await request(app)
      .post('/serviceOrders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        vehicleId: 1,
        description: 'Intento de cliente',
      });
    expect(clientForbidden.status).toBe(403);

    const notFound = await request(app)
      .get('/serviceOrders/999999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(notFound.status).toBe(404);
  });
});