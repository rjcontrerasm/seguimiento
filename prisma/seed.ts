import { PrismaClient, Role, OrderStatus, OrderType, Currency } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Demo12345*', 10);

  const [admin, operaciones, comercial] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@seguimiento.pe' },
      update: {},
      create: { name: 'Admin Demo', email: 'admin@seguimiento.pe', passwordHash, role: Role.ADMIN }
    }),
    prisma.user.upsert({
      where: { email: 'operaciones@seguimiento.pe' },
      update: {},
      create: { name: 'Operaciones Demo', email: 'operaciones@seguimiento.pe', passwordHash, role: Role.OPERACIONES }
    }),
    prisma.user.upsert({
      where: { email: 'comercial@seguimiento.pe' },
      update: {},
      create: { name: 'Comercial Demo', email: 'comercial@seguimiento.pe', passwordHash, role: Role.COMERCIAL }
    })
  ]);

  const entity = await prisma.entity.upsert({
    where: { ruc: '20123456789' },
    update: {},
    create: {
      name: 'Ministerio Demo',
      ruc: '20123456789',
      address: 'Av. Principal 123, Lima',
      contactName: 'Juan Pérez',
      contactEmail: 'jperez@entidad.gob.pe',
      contactPhone: '999888777',
      userArea: 'Oficina de TI'
    }
  });

  const order = await prisma.order.upsert({
    where: {
      type_number_year_entityId: {
        type: OrderType.OC,
        number: '0001',
        year: new Date().getFullYear(),
        entityId: entity.id
      }
    },
    update: {},
    create: {
      type: OrderType.OC,
      number: '0001',
      year: new Date().getFullYear(),
      entityId: entity.id,
      description: 'Adquisición de licencias',
      currency: Currency.PEN,
      amount: 15000,
      status: OrderStatus.En_Ejecucion,
      startDate: new Date(),
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 20),
      ownerUserId: operaciones.id
    }
  });

  await prisma.comment.create({
    data: {
      orderId: order.id,
      body: 'Orden inicial registrada desde seed.',
      createdByUserId: admin.id
    }
  });

  console.log({ admin: admin.email, operaciones: operaciones.email, comercial: comercial.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
