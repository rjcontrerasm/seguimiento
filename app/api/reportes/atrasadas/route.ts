import { prisma } from '@/lib/prisma';

export async function GET() {
  const orders = await prisma.order.findMany({
    where: { dueDate: { lt: new Date() }, status: { notIn: ['Entregada', 'Cerrada'] } },
    include: { entity: true }
  });
  return Response.json(orders);
}
