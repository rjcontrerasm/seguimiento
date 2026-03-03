import { prisma } from '@/lib/prisma';

export async function GET() {
  const orders = await prisma.order.findMany({ include: { entity: true, owner: true } });
  const header = 'tipo,numero,anio,entidad,estado,monto,responsable\n';
  const rows = orders.map((o) => [o.type, o.number, o.year, o.entity.name, o.status, o.amount, o.owner.name].join(','));
  return new Response(header + rows.join('\n'), { headers: { 'content-type': 'text/csv; charset=utf-8' } });
}
