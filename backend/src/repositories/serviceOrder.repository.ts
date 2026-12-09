import { Prisma, OrderStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ServiceOrderInput } from '../models/serviceOrder.model';

export type Db = Prisma.TransactionClient;

interface LockedServiceOrder {
  id: number;
  status: OrderStatus;
}

function isNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

export function inTransaction<T>(work: (db: Db) => Promise<T>): Promise<T> {
  return prisma.$transaction(work);
}

export async function lockById(db: Db, id: number): Promise<LockedServiceOrder | null> {
  const rows = await db.$queryRaw<LockedServiceOrder[]>`
    SELECT id, status FROM "ServiceOrder" WHERE id = ${id} FOR UPDATE
  `;
  return rows[0] ?? null;
}

export function findAll() {
  return prisma.serviceOrder.findMany({ orderBy: { id: 'asc' } });
}

export async function findPage({
  search,
  page = 1,
  limit = 20,
}: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  const trimmed = search?.trim();
  const where: Prisma.ServiceOrderWhereInput = trimmed
    ? {
        OR: [
          { description: { contains: trimmed, mode: 'insensitive' } },
          { vehicle: { plate: { contains: trimmed, mode: 'insensitive' } } },
          { vehicle: { ownerName: { contains: trimmed, mode: 'insensitive' } } },
          { mechanic: { name: { contains: trimmed, mode: 'insensitive' } } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.serviceOrder.findMany({
      where,
      orderBy: { id: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        vehicle: true,
        mechanic: true,
      },
    }),
    prisma.serviceOrder.count({ where }),
  ]);

  return { items, total };
}

export function findById(id: number) {
  return prisma.serviceOrder.findUnique({
    where: { id },
    include: {
      vehicle: true,
      mechanic: true,
    },
  });
}

export function create(data: ServiceOrderInput) {
  return prisma.serviceOrder.create({ data });
}

export async function update(id: number, data: Partial<ServiceOrderInput>) {
  try {
    return await prisma.serviceOrder.update({ where: { id }, data });
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export function updateWithClient(db: Db, id: number, data: Partial<ServiceOrderInput>) {
  return db.serviceOrder.update({ where: { id }, data });
}

export async function remove(id: number): Promise<boolean> {
  try {
    await prisma.serviceOrder.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isNotFound(error)) return false;
    throw error;
  }
}

export function findWithOwner(id: number) {
  return prisma.serviceOrder.findUnique({
    where: { id },
    include: { mechanic: { select: { userId: true } } },
  });
}

export function findByMechanicId(mechanicId: number) {
  return prisma.serviceOrder.findMany({
    where: { mechanicId },
    orderBy: { id: 'asc' },
  });
}