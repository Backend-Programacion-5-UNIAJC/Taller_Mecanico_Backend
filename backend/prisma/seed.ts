import 'dotenv/config';
import { PrismaClient, OrderStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Mecánicos: email es único, por eso upsert (idempotente en múltiples ejecuciones)
  const mechanicsData = [
    { name: 'Mario Gómez', email: 'mario@taller.com', specialty: 'Motor y Transmisión' },
    { name: 'Luis Rodríguez', email: 'luis@taller.com', specialty: 'Frenos y Suspensión' },
    { name: 'Carlos Pérez', email: 'carlos@taller.com', specialty: 'Electricidad Automotriz' },
  ];

  const createdMechanics = [];
  for (const m of mechanicsData) {
    createdMechanics.push(
      await prisma.mechanic.upsert({
        where: { email: m.email },
        update: { name: m.name, specialty: m.specialty },
        create: m,
      })
    );
  }
  const [mario, luis] = createdMechanics;

  // 2. Vehículos: plate es único, upsert garantiza idempotencia
  const vehiclesData = [
    { plate: 'ABC-123', brand: 'Renault', model: 'Duster 2014', ownerName: 'Ana Torres' },
    { plate: 'XYZ-789', brand: 'Chevrolet', model: 'Aveo 2012', ownerName: 'Pedro Picapiedra' },
    { plate: 'MNO-456', brand: 'Mazda', model: '3 2018', ownerName: 'Sofia Vergara' },
    { plate: 'JKL-999', brand: 'Toyota', model: 'Hilux 2020', ownerName: 'Carlos Administrador' },
  ];

  for (const v of vehiclesData) {
    await prisma.vehicle.upsert({
      where: { plate: v.plate },
      update: { brand: v.brand, model: v.model, ownerName: v.ownerName },
      create: v,
    });
  }

  // 3. Cuentas para iniciar sesión (contraseña de prueba: Clave123*)
  const passwordHash = await bcrypt.hash('Clave123*', 10);
  const accounts = [
    { name: 'Administrador', email: 'admin@taller.com', role: 'ADMIN' as const, mechanicId: null },
    { name: 'Mario Gómez', email: 'mario.user@taller.com', role: 'MECHANIC' as const, mechanicId: mario.id },
    { name: 'Luis Rodríguez', email: 'luis.user@taller.com', role: 'MECHANIC' as const, mechanicId: luis.id },
    { name: 'Ana Torres (Cliente)', email: 'ana@cliente.com', role: 'CLIENT' as const, mechanicId: null },
  ];

  for (const c of accounts) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: { name: c.name, role: c.role },
      create: {
        name: c.name,
        email: c.email,
        password: passwordHash,
        role: c.role,
      },
    });

    if (c.mechanicId) {
      await prisma.mechanic.update({
        where: { id: c.mechanicId },
        data: { userId: user.id },
      });
    }
  }

  // 4. Orden de servicio de ejemplo vinculada a vehículo y mecánico
  const vehiculoDuster = await prisma.vehicle.findUniqueOrThrow({ where: { plate: 'ABC-123' } });
  const description = 'Mantenimiento preventivo, cambio de aceite y filtros.';

  const ordenExistente = await prisma.serviceOrder.findFirst({
    where: {
      vehicleId: vehiculoDuster.id,
      description,
    },
  });

  if (!ordenExistente) {
    await prisma.serviceOrder.create({
      data: {
        vehicleId: vehiculoDuster.id,
        mechanicId: mario.id,
        description,
        status: OrderStatus.IN_PROGRESS,
      },
    });
  }

  console.log('Seed del Taller Mecánico completado con éxito.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());