import { getDashboardKpis } from '@/lib/kpi';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function DashboardPage() {
  const kpis = await getDashboardKpis();
  const alerts = await prisma.order.findMany({
    where: { status: { in: ['Registrada', 'En_Ejecucion', 'Entregada'] } },
    take: 10,
    orderBy: { dueDate: 'asc' },
    include: { entity: true }
  });

  return (
    <main className="container-app space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <section className="grid md:grid-cols-3 gap-4">
        <div className="card">Órdenes activas: <b>{kpis.activas}</b></div>
        <div className="card">Facturas pendientes: <b>{kpis.pendientesFactura}</b></div>
        <div className="card">Órdenes con riesgo: <b>{kpis.riesgo}</b></div>
      </section>
      <section className="grid md:grid-cols-3 gap-4">
        <div className="card">Entregas 7 días: {kpis.proximas7}</div>
        <div className="card">Entregas 15 días: {kpis.proximas15}</div>
        <div className="card">Entregas 30 días: {kpis.proximas30}</div>
      </section>
      <div className="card">
        <h2 className="font-semibold mb-2">Bandeja de alertas (MVP)</h2>
        <ul className="space-y-2 text-sm">
          {alerts.map((o) => (
            <li key={o.id} className="flex justify-between border-b pb-2">
              <span>{o.type}-{o.number}/{o.year} · {o.entity.name}</span>
              <Link href={`/ordenes/${o.id}`} className="text-blue-600">Ver</Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
