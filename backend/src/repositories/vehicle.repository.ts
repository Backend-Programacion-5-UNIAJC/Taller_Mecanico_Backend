import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';

function isNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

export function findAll() {
  return prisma.vehicle.findMany({ orderBy: { id: 'asc' } });
}

export async function findPage({search,page = 1,limit = 20,}: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  const trimmed = search?.trim();
  const where: Prisma.VehicleWhereInput = trimmed
    ? {
        OR: [
          { plate: { contains: trimmed, mode: 'insensitive' } },
          { brand: { contains: trimmed, mode: 'insensitive' } },
          { model: { contains: trimmed, mode: 'insensitive' } },
          { ownerName: { contains: trimmed, mode: 'insensitive' } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.vehicle.findMany({
      where,
      orderBy: { id: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.vehicle.count({ where }),
  ]);

  return { items, total };
}

export function findById(id: number) {
  return prisma.vehicle.findUnique({ where: { id } });
}

export function findByIdWithOrders(id: number) {
  return prisma.vehicle.findUnique({
    where: { id },
    include: { serviceOrders: true },
  });
}

export function create(data: Prisma.VehicleCreateInput) {
  return prisma.vehicle.create({ data });
}

export async function update(id: number, data: Prisma.VehicleUpdateInput) {
  try {
    return await prisma.vehicle.update({ where: { id }, data });
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export async function remove(id: number): Promise<boolean> {
  try {
    await prisma.vehicle.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isNotFound(error)) return false;
    throw error;
  }
}