import { Prisma, Mechanic } from '@prisma/client';
import { prisma } from '../lib/prisma';

function isNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

export function findAll() {
  return prisma.mechanic.findMany({ orderBy: { id: 'asc' } });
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
  const where: Prisma.MechanicWhereInput = trimmed
    ? {
        OR: [
          { name: { contains: trimmed, mode: 'insensitive' } },
          { specialty: { contains: trimmed, mode: 'insensitive' } },
          { email: { contains: trimmed, mode: 'insensitive' } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.mechanic.findMany({
      where,
      orderBy: { id: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.mechanic.count({ where }),
  ]);

  return { items, total };
}

export function findById(id: number) {
  return prisma.mechanic.findUnique({ where: { id } });
}

export function findByIdWithOrders(id: number) {
  return prisma.mechanic.findUnique({
    where: { id },
    include: { serviceOrders: true },
  });
}

export function findByUserId(userId: number) {
  return prisma.mechanic.findUnique({
    where: { userId },
  });
}

export function create(data: Prisma.MechanicUncheckedCreateInput) {
  return prisma.mechanic.create({ data });
}

export async function update(id: number, data: Prisma.MechanicUncheckedUpdateInput) {
  try {
    return await prisma.mechanic.update({ where: { id }, data });
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export async function remove(id: number): Promise<boolean> {
  try {
    await prisma.mechanic.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isNotFound(error)) return false;
    throw error;
  }
}