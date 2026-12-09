import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { cleanDatabase, newClient, PASSWORD } from '../helpers';

beforeEach(cleanDatabase);
afterAll(() => prisma.$disconnect());

const ana = { name: 'Ana Torres', email: 'ana@test.com', password: PASSWORD };

describe('POST /auth/register', () => {
  it('crea un CLIENT y no devuelve la contrasena', async () => {
    const res = await request(app).post('/auth/register').send(ana);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ email: ana.email, role: 'CLIENT' });
    expect(res.body).not.toHaveProperty('password');
  });

  it('guarda la contrasena como hash bcrypt', async () => {
    await request(app).post('/auth/register').send(ana);
    const saved = await prisma.user.findUniqueOrThrow({ where: { email: ana.email } });
    expect(saved.password).not.toBe(ana.password);
    expect(saved.password).toMatch(/^\$2/);
  });

  it('ignora el rol enviado en el body y asigna CLIENT', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ ...ana, role: 'ADMIN' });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('CLIENT');
  });

  it('responde 409 si el email ya existe', async () => {
    await request(app).post('/auth/register').send(ana);
    const res = await request(app).post('/auth/register').send(ana);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('responde 400 cuando los datos son invalidos', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ name: 'A', email: 'no-es-email', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /auth/login y GET /auth/me', () => {
  it('con credenciales correctas entrega un token valido', async () => {
    const token = await newClient('luis@test.com');
    const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('luis@test.com');
  });

  it('con contrasena incorrecta responde 401', async () => {
    await newClient('luis@test.com');
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'luis@test.com', password: 'clave-incorrecta' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('sin token responde 401', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });
});