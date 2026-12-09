import { OrderStatus } from '@prisma/client';

export interface ServiceOrder {
  id: number;
  vehicleId: number;
  mechanicId: number | null;
  description: string;
  fecha?: Date;
  status?: OrderStatus;
}

export type ServiceOrderInput = Omit<ServiceOrder, 'id'>;

export type ServiceOrderUpdateInput = Partial<Omit<ServiceOrder, 'id' | 'vehicleId'>> & {
  status?: OrderStatus;
};