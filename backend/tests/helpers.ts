import bcrypt from 'bcryptjs';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';

export const PASSWORD = 'Clave123*';

export async function cleanDatabase() {
  await prisma.serviceOrder.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.mechanic.deleteMany();
  await prisma.user.deleteMany();
}

export async function loginAs(email: string): Promise<string> {
  const res = await request(app).post('/auth/login').send({ email, password: PASSWORD });
  return res.body.token;
}

export async function newClient(email: string): Promise<string> {
  await request(app).post('/auth/register').send({
    name: 'Cliente Prueba',
    email,
    password: PASSWORD,
  });
  return loginAs(email);
}

export async function newMechanic(email: string) {
  const user = await prisma.user.create({
    data: {
      name: 'Mecanico Prueba',
      email,
      password: await bcrypt.hash(PASSWORD, 4),
      role: 'MECHANIC',
    },
  });
  const mechanic = await prisma.mechanic.create({
    data: {
      name: 'Mecanico Prueba',
      specialty: 'General',
      email: `perfil.${email}`,
      userId: user.id,
    },
  });
  return { token: await loginAs(email), mechanicId: mechanic.id, userId: user.id };
}

export async function newAdmin(email: string): Promise<string> {
  await prisma.user.create({
    data: {
      name: 'Admin Prueba',
      email,
      password: await bcrypt.hash(PASSWORD, 4),
      role: 'ADMIN',
    },
  });
  return loginAs(email);
}