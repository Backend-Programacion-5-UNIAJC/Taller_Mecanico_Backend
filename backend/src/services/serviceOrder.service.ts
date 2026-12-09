import { OrderStatus } from '@prisma/client';
import * as serviceOrderRepository from '../repositories/serviceOrder.repository';
import * as mechanicRepository from '../repositories/mechanic.repository';
import { ServiceOrderInput } from '../models/serviceOrder.model';
import { AuthUser } from '../models/user.model';
import { AppError } from '../errors/app-error';
import { ListQuery } from './mechanic.service';

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['PENDING', 'IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

function validateStatusTransition(currentStatus: OrderStatus, nextStatus?: OrderStatus) {
  if (!nextStatus || nextStatus === currentStatus) return;

  if (currentStatus === 'COMPLETED' || currentStatus === 'CANCELLED') {
    throw new AppError(
      409,
      `No se puede modificar una orden en estado ${currentStatus}`,
      'ORDER_CLOSED'
    );
  }

  const allowed = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      409,
      `Transicion de estado no permitida de ${currentStatus} a ${nextStatus}`,
      'INVALID_STATUS_TRANSITION'
    );
  }
}

export async function listServiceOrders(query: ListQuery = {}) {
  return serviceOrderRepository.findPage({
    search: query.search,
    page: query.page ?? 1,
    limit: query.limit ?? 20,
  });
}

export async function findServiceOrderById(id: number) {
  const order = await serviceOrderRepository.findById(id);
  if (!order) {
    throw new AppError(404, 'Orden de servicio no encontrada', 'SERVICE_ORDER_NOT_FOUND');
  }
  return order;
}

export async function createServiceOrder(data: ServiceOrderInput, user: AuthUser) {
  const payload: ServiceOrderInput = {
    ...data,
    description: data.description.trim(),
  };

  if (payload.status === 'COMPLETED') {
    throw new AppError(
      409,
      'Una orden nueva no puede crearse directamente en estado COMPLETED',
      'INVALID_INITIAL_STATUS'
    );
  }

  if (user.role === 'MECHANIC') {
    const mechanic = await mechanicRepository.findByUserId(user.id);
    if (!mechanic) {
      throw new AppError(404, 'El usuario no tiene perfil de mecanico', 'MECHANIC_NOT_FOUND');
    }
    payload.mechanicId = mechanic.id;
  }

  return serviceOrderRepository.create(payload);
}

export async function updateServiceOrderAsOwner(
  id: number,
  user: AuthUser,
  data: Partial<ServiceOrderInput> & { status?: OrderStatus }
) {
  return serviceOrderRepository.inTransaction(async (db) => {
    const lockedOrder = await serviceOrderRepository.lockById(db, id);
    if (!lockedOrder) {
      throw new AppError(404, 'Orden de servicio no encontrada', 'SERVICE_ORDER_NOT_FOUND');
    }

    const currentOrder = await db.serviceOrder.findUnique({
      where: { id },
      include: { mechanic: { select: { userId: true } } },
    });

    if (!currentOrder) {
      throw new AppError(404, 'Orden de servicio no encontrada', 'SERVICE_ORDER_NOT_FOUND');
    }

    if (user.role !== 'ADMIN' && currentOrder.mechanic?.userId !== user.id) {
      throw new AppError(
        403,
        'Solo el mecanico asignado o un administrador puede gestionar esta orden',
        'NOT_SERVICE_ORDER_OWNER'
      );
    }

    const currentStatus = lockedOrder.status as OrderStatus;

    if (currentStatus === 'COMPLETED' || currentStatus === 'CANCELLED') {
      throw new AppError(
        409,
        `No se puede modificar una orden en estado ${currentStatus}`,
        'ORDER_CLOSED'
      );
    }

    validateStatusTransition(currentStatus, data.status);

    const effectiveMechanicId =
      data.mechanicId !== undefined ? data.mechanicId : currentOrder.mechanicId;

    if (data.status === 'IN_PROGRESS' && !effectiveMechanicId) {
      throw new AppError(
        409,
        'Debe asignar un mecanico antes de pasar la orden a IN_PROGRESS',
        'MECHANIC_REQUIRED_FOR_IN_PROGRESS'
      );
    }

    return serviceOrderRepository.updateWithClient(db, id, {
      ...data,
      ...(data.description !== undefined ? { description: data.description.trim() } : {}),
    });
  });
}

export async function deleteServiceOrderAsOwner(id: number, user: AuthUser) {
  const order = await serviceOrderRepository.findWithOwner(id);
  if (!order) {
    throw new AppError(404, 'Orden de servicio no encontrada', 'SERVICE_ORDER_NOT_FOUND');
  }
  if (user.role !== 'ADMIN' && order.mechanic?.userId !== user.id) {
    throw new AppError(
      403,
      'Solo el mecanico asignado o un administrador puede gestionar esta orden',
      'NOT_SERVICE_ORDER_OWNER'
    );
  }
  const deleted = await serviceOrderRepository.remove(id);
  if (!deleted) {
    throw new AppError(404, 'Orden de servicio no encontrada', 'SERVICE_ORDER_NOT_FOUND');
  }
}

export async function getMyServiceOrders(user: AuthUser) {
  if (user.role === 'ADMIN') {
    return serviceOrderRepository.findAll();
  }

  const mechanic = await mechanicRepository.findByUserId(user.id);
  if (!mechanic) {
    return [];
  }

  return serviceOrderRepository.findByMechanicId(mechanic.id);
}