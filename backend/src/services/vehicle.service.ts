import * as vehicleRepository from '../repositories/vehicle.repository';
import { AppError } from '../errors/app-error';
import { ListQuery } from './mechanic.service';

export interface CreateVehicleInput {
  plate: string;
  brand: string;
  model: string;
  ownerName: string;
}

export interface UpdateVehicleInput {
  plate?: string;
  brand?: string;
  model?: string;
  ownerName?: string;
}

export async function listVehicles(query: ListQuery = {}) {
  return vehicleRepository.findPage({
    search: query.search,
    page: query.page ?? 1,
    limit: query.limit ?? 20,
  });
}

export async function findVehicleById(id: number) {
  const vehicle = await vehicleRepository.findByIdWithOrders(id);

  if (!vehicle) {
    throw new AppError(404, 'Vehiculo no encontrado', 'VEHICLE_NOT_FOUND');
  }

  return vehicle;
}

export async function createVehicle(data: CreateVehicleInput) {
  return vehicleRepository.create({
    plate: data.plate.trim().toUpperCase(),
    brand: data.brand.trim(),
    model: data.model.trim(),
    ownerName: data.ownerName.trim(),
  });
}

export async function updateVehicle(id: number, data: UpdateVehicleInput) {
  await findVehicleById(id);

  return vehicleRepository.update(id, {
    ...(data.plate !== undefined ? { plate: data.plate.trim().toUpperCase() } : {}),
    ...(data.brand !== undefined ? { brand: data.brand.trim() } : {}),
    ...(data.model !== undefined ? { model: data.model.trim() } : {}),
    ...(data.ownerName !== undefined ? { ownerName: data.ownerName.trim() } : {}),
  });
}

export async function deleteVehicle(id: number): Promise<void> {
  await findVehicleById(id);
  await vehicleRepository.remove(id);
}