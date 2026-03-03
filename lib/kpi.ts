import { prisma } from './prisma';

export async function getDashboardKpis() {
  const now = new Date();
  const [activas, pendientesFactura, ordenes] = await Promise.all([
    prisma.order.count({ where: { status: { in: ['Registrada', 'En_Ejecucion', 'Entregada', 'Facturada'] } } }),
    prisma.invoice.count({ where: { status: { in: ['Pendiente', 'Emitida'] } } }),
    prisma.order.findMany({ select: { dueDate: true, status: true } })
  ]);

  const days = (n: number) => new Date(now.getTime() + n * 86400000);
  const [d7, d15, d30] = await Promise.all([
    prisma.order.count({ where: { dueDate: { gte: now, lte: days(7) }, status: { notIn: ['Cerrada', 'Entregada'] } } }),
    prisma.order.count({ where: { dueDate: { gte: now, lte: days(15) }, status: { notIn: ['Cerrada', 'Entregada'] } } }),
    prisma.order.count({ where: { dueDate: { gte: now, lte: days(30) }, status: { notIn: ['Cerrada', 'Entregada'] } } })
  ]);

  const riesgo = ordenes.filter((o) => o.dueDate <= days(7) && o.status !== 'Entregada' && o.status !== 'Cerrada').length;
  return { activas, pendientesFactura, proximas7: d7, proximas15: d15, proximas30: d30, riesgo };
}
