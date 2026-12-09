import * as serviceOrderRepository from '../../src/repositories/serviceOrder.repository';
import * as mechanicRepository from '../../src/repositories/mechanic.repository';
import { updateServiceOrderAsOwner } from '../../src/services/serviceOrder.service';
import { AuthUser } from '../../src/models/user.model';

jest.mock('../../src/repositories/serviceOrder.repository');
jest.mock('../../src/repositories/mechanic.repository');

const orders = jest.mocked(serviceOrderRepository);
const _mechanics = jest.mocked(mechanicRepository);

const mechanicUser: AuthUser = { id: 10, role: 'MECHANIC' };
const otherMechanicUser: AuthUser = { id: 99, role: 'MECHANIC' };

const mockDb = {
    serviceOrder: {
        findUnique: jest.fn(),
    },
};

beforeEach(() => {
    jest.resetAllMocks();
    orders.inTransaction.mockImplementation((work) =>
        work(mockDb as unknown as serviceOrderRepository.Db)
    );
    orders.lockById.mockResolvedValue({ id: 1, status: 'PENDING' });
    mockDb.serviceOrder.findUnique.mockResolvedValue({
        id: 1,
        vehicleId: 5,
        mechanicId: 2,
        description: 'Cambio de aceite',
        status: 'PENDING',
        mechanic: { userId: 10 },
    });
});

describe('updateServiceOrderAsOwner (regla de transiciones de estado)', () => {
    it('permite pasar de PENDING a IN_PROGRESS cuando tiene mecanico asignado', async () => {
        const updated = {
            id: 1,
            vehicleId: 5,
            mechanicId: 2,
            description: 'Cambio de aceite',
            fecha: new Date(),
            status: 'IN_PROGRESS' as const,
        };
        orders.updateWithClient.mockResolvedValue(updated);

        const result = await updateServiceOrderAsOwner(1, mechanicUser, { status: 'IN_PROGRESS' });

        expect(result.status).toBe('IN_PROGRESS');
        expect(orders.updateWithClient).toHaveBeenCalledTimes(1);
    });

    it('rechaza con INVALID_STATUS_TRANSITION al saltar de PENDING a COMPLETED', async () => {
        await expect(
            updateServiceOrderAsOwner(1, mechanicUser, { status: 'COMPLETED' })
        ).rejects.toMatchObject({
            statusCode: 409,
            code: 'INVALID_STATUS_TRANSITION',
        });
        expect(orders.updateWithClient).not.toHaveBeenCalled();
    });

    it('rechaza con ORDER_CLOSED si la orden ya esta COMPLETED', async () => {
        orders.lockById.mockResolvedValue({ id: 1, status: 'COMPLETED' });

        await expect(
            updateServiceOrderAsOwner(1, mechanicUser, { status: 'IN_PROGRESS' })
        ).rejects.toMatchObject({
            statusCode: 409,
            code: 'ORDER_CLOSED',
        });
        expect(orders.updateWithClient).not.toHaveBeenCalled();
    });

    it('rechaza con MECHANIC_REQUIRED_FOR_IN_PROGRESS si no hay mecanico asignado', async () => {
        mockDb.serviceOrder.findUnique.mockResolvedValue({
            id: 1,
            vehicleId: 5,
            mechanicId: null,
            description: 'Cambio de aceite',
            status: 'PENDING',
            mechanic: null,
        });

        await expect(
            updateServiceOrderAsOwner(1, { id: 1, role: 'ADMIN' }, { status: 'IN_PROGRESS' })
        ).rejects.toMatchObject({
            statusCode: 409,
            code: 'MECHANIC_REQUIRED_FOR_IN_PROGRESS',
        });
    });

    it('rechaza con NOT_SERVICE_ORDER_OWNER (403) si otro mecanico intenta modificarla', async () => {
        await expect(
            updateServiceOrderAsOwner(1, otherMechanicUser, { status: 'IN_PROGRESS' })
        ).rejects.toMatchObject({
            statusCode: 403,
            code: 'NOT_SERVICE_ORDER_OWNER',
        });
        expect(orders.updateWithClient).not.toHaveBeenCalled();
    });
});