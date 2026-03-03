import { addCommentAction, createDeliverableAction, updateOrderStatusAction } from '@/app/actions';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      entity: true,
      owner: true,
      milestones: true,
      deliverables: true,
      invoices: true,
      attachments: true,
      comments: { include: { createdBy: true }, orderBy: { createdAt: 'desc' } },
      auditLogs: { include: { createdBy: true }, orderBy: { createdAt: 'desc' } }
    }
  });
  if (!order) return notFound();

  const invoiced = order.invoices.reduce((acc, i) => acc + Number(i.amount), 0);

  return (
    <main className="container-app space-y-4">
      <h1 className="text-2xl font-semibold">Orden {order.type}-{order.number}/{order.year}</h1>
      <section className="card grid md:grid-cols-3 gap-2 text-sm">
        <div><b>Entidad:</b> {order.entity.name}</div>
        <div><b>Estado:</b> {order.status}</div>
        <div><b>Responsable:</b> {order.owner.name}</div>
        <div className="md:col-span-3"><b>Descripción:</b> {order.description}</div>
      </section>

      <section className="card">
        <h2 className="font-semibold mb-2">Cambiar estado</h2>
        <form action={updateOrderStatusAction} className="flex gap-2 items-end">
          <input type="hidden" name="orderId" value={order.id} />
          <select name="status" className="border rounded px-2 py-2">
            {['Registrada','En_Ejecucion','Entregada','Facturada','Cerrada','Anulada'].map((s) => <option key={s}>{s}</option>)}
          </select>
          <input name="reason" className="border rounded px-2 py-2 flex-1" placeholder="Motivo (obligatorio al anular)" />
          <button className="bg-slate-900 text-white rounded px-3 py-2">Actualizar</button>
        </form>
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold">Entregables</h3>
          <ul className="my-2 text-sm space-y-1">{order.deliverables.map((d) => <li key={d.id}>{d.name} · {d.status}</li>)}</ul>
          <form action={createDeliverableAction} className="space-y-2">
            <input type="hidden" name="orderId" value={order.id} />
            <input name="name" className="border rounded px-2 py-1 w-full" placeholder="Nombre" required />
            <input name="description" className="border rounded px-2 py-1 w-full" placeholder="Descripción" required />
            <input name="plannedDate" type="date" className="border rounded px-2 py-1 w-full" required />
            <select name="status" className="border rounded px-2 py-1 w-full"><option>Pendiente</option><option>Entregado</option><option>Observado</option><option>Aprobado</option></select>
            <textarea name="notes" className="border rounded px-2 py-1 w-full" placeholder="Notas" />
            <button className="bg-slate-900 text-white rounded px-3 py-2">Agregar</button>
          </form>
        </div>
        <div className="card text-sm">
          <h3 className="font-semibold">Facturación</h3>
          <p>Monto orden: {order.currency} {Number(order.amount).toFixed(2)}</p>
          <p>Facturado: {order.currency} {invoiced.toFixed(2)}</p>
          <p>Saldo: {order.currency} {(Number(order.amount) - invoiced).toFixed(2)}</p>
          <ul className="my-2 space-y-1">{order.invoices.map((i) => <li key={i.id}>{i.invoiceNumber} · {i.status}</li>)}</ul>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold">Bitácora / Comentarios</h3>
          <form action={addCommentAction} className="flex gap-2 my-2">
            <input type="hidden" name="orderId" value={order.id} />
            <input name="body" className="border rounded px-2 py-1 flex-1" placeholder="Agregar comentario" />
            <button className="border rounded px-2">Publicar</button>
          </form>
          <ul className="text-sm space-y-1">{order.comments.map((c) => <li key={c.id}><b>{c.createdBy.name}:</b> {c.body}</li>)}</ul>
        </div>
        <div className="card">
          <h3 className="font-semibold">Auditoría</h3>
          <ul className="text-sm space-y-1">{order.auditLogs.map((a) => <li key={a.id}>{a.action} · {a.createdBy.name}</li>)}</ul>
        </div>
      </section>
    </main>
  );
}
