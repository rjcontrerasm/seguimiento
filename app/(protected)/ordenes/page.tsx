import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function OrdersPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const q = typeof searchParams.q === 'string' ? searchParams.q : '';
  const status = typeof searchParams.status === 'string' ? searchParams.status : '';

  const orders = await prisma.order.findMany({
    where: {
      AND: [
        q ? { OR: [{ number: { contains: q, mode: 'insensitive' } }, { entity: { name: { contains: q, mode: 'insensitive' } } }] } : {},
        status ? { status: status as any } : {}
      ]
    },
    include: { entity: true, owner: true },
    orderBy: { updatedAt: 'desc' }
  });

  return (
    <main className="container-app space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Órdenes</h1>
        <Link href="/ordenes/nueva" className="bg-slate-900 text-white px-3 py-2 rounded">Nueva orden</Link>
      </div>
      <form className="card flex gap-2">
        <input name="q" defaultValue={q} className="border rounded px-2 py-1 flex-1" placeholder="Buscar por nro o entidad" />
        <select name="status" defaultValue={status} className="border rounded px-2 py-1">
          <option value="">Todos</option><option>Registrada</option><option>En_Ejecucion</option><option>Entregada</option><option>Facturada</option><option>Cerrada</option><option>Anulada</option>
        </select>
        <button className="border rounded px-3">Filtrar</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b"><th>Nro</th><th>Entidad</th><th>Estado</th><th>Vence</th><th>Responsable</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b hover:bg-slate-50">
                <td><Link href={`/ordenes/${o.id}`} className="text-blue-600">{o.type}-{o.number}/{o.year}</Link></td>
                <td>{o.entity.name}</td>
                <td>{o.status}</td>
                <td>{o.dueDate.toISOString().slice(0, 10)}</td>
                <td>{o.owner.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
