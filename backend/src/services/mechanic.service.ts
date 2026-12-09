import * as mechanicRepository from '../repositories/mechanic.repository';
import { AppError } from '../errors/app-error';

export interface ListQuery {
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateMechanicInput {
  name: string;
  specialty: string;
  email: string;
  userId?: number | null;
}

export interface UpdateMechanicInput {
  name?: string;
  specialty?: string;
  email?: string;
  userId?: number | null;
}

export async function listMechanics(query: ListQuery = {}) {
  return mechanicRepository.findPage({
    search: query.search,
    page: query.page ?? 1,
    limit: query.limit ?? 20,
  });
}

export async function findMechanicById(id: number) {
  const mechanic = await mechanicRepository.findByIdWithOrders(id);

  if (!mechanic) {
    throw new AppError(404, 'Mecanico no encontrado', 'MECHANIC_NOT_FOUND');
  }

  return mechanic;
}

export async function createMechanic(data: CreateMechanicInput) {
  return mechanicRepository.create({
    name: data.name.trim(),
    specialty: data.specialty.trim(),
    email: data.email.trim().toLowerCase(),
    userId: data.userId ?? null,
  });
}

export async function updateMechanic(id: number, data: UpdateMechanicInput) {
  await findMechanicById(id);

  return mechanicRepository.update(id, {
    ...(data.name !== undefined ? { name: data.name.trim() } : {}),
    ...(data.specialty !== undefined ? { specialty: data.specialty.trim() } : {}),
    ...(data.email !== undefined ? { email: data.email.trim().toLowerCase() } : {}),
    ...(data.userId !== undefined ? { userId: data.userId } : {}),
  });
}

export async function deleteMechanic(id: number): Promise<void> {
  await findMechanicById(id);
  await mechanicRepository.remove(id);
}