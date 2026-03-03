import { prisma } from '@/lib/prisma';

export async function GET() {
  const now = new Date();
  const max = new Date(now.getTime() + 30 * 86400000);
  const orders = await prisma.order.findMany({
    where: { dueDate: { gte: now, lte: max }, status: { notIn: ['Entregada', 'Cerrada'] } },
    include: { entity: true }
  });
  return Response.json(orders);
}
