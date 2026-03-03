import { createOrderAction } from '@/app/actions';
import { prisma } from '@/lib/prisma';

export default async function NewOrderPage() {
  const [entities, users] = await Promise.all([
    prisma.entity.findMany({ orderBy: { name: 'asc' } }),
    prisma.user.findMany({ where: { role: { in: ['ADMIN', 'OPERACIONES'] } }, orderBy: { name: 'asc' } })
  ]);

  return (
    <main className="container-app">
      <form action={createOrderAction} className="card grid md:grid-cols-2 gap-3">
        <h1 className="md:col-span-2 text-xl font-semibold">Nueva Orden</h1>
        <select name="type" className="border rounded px-2 py-2"><option>OC</option><option>OS</option></select>
        <input name="number" placeholder="Número" className="border rounded px-2 py-2" required />
        <input name="year" type="number" defaultValue={new Date().getFullYear()} className="border rounded px-2 py-2" required />
        <select name="entityId" className="border rounded px-2 py-2" required>{entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
        <input name="description" placeholder="Descripción" className="border rounded px-2 py-2 md:col-span-2" required />
        <select name="currency" className="border rounded px-2 py-2"><option>PEN</option><option>USD</option></select>
        <input name="amount" type="number" step="0.01" className="border rounded px-2 py-2" required />
        <select name="status" className="border rounded px-2 py-2"><option>Registrada</option></select>
        <select name="ownerUserId" className="border rounded px-2 py-2" required>{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
        <input name="startDate" type="date" className="border rounded px-2 py-2" required />
        <input name="dueDate" type="date" className="border rounded px-2 py-2" required />
        <button className="md:col-span-2 bg-slate-900 text-white rounded py-2">Guardar</button>
      </form>
    </main>
  );
}
