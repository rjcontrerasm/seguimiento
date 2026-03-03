'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { canTransition, requiresCancellationReason } from '@/lib/order-rules';
import { deliverableSchema, orderSchema } from '@/lib/validations';

export async function createOrderAction(formData: FormData) {
  const session = await getAuthSession();
  if (!session?.user?.id) throw new Error('No autorizado');
  const parsed = orderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error(parsed.error.errors[0].message);

  const duplicate = await prisma.order.findFirst({
    where: {
      type: parsed.data.type,
      number: parsed.data.number,
      year: parsed.data.year,
      entityId: parsed.data.entityId
    }
  });
  if (duplicate) throw new Error('Ya existe una orden con type+year+entity+number');

  const order = await prisma.order.create({
    data: {
      ...parsed.data,
      startDate: new Date(parsed.data.startDate),
      dueDate: new Date(parsed.data.dueDate)
    }
  });

  await prisma.auditLog.create({
    data: {
      orderId: order.id,
      action: 'ORDER_CREATED',
      afterJson: order as any,
      createdByUserId: session.user.id
    }
  });

  revalidatePath('/ordenes');
}

export async function updateOrderStatusAction(formData: FormData) {
  const session = await getAuthSession();
  if (!session?.user?.id) throw new Error('No autorizado');
  const orderId = String(formData.get('orderId'));
  const nextStatus = String(formData.get('status')) as any;
  const reason = String(formData.get('reason') ?? '');

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error('Orden no encontrada');

  if (!canTransition(order.status, nextStatus)) throw new Error('Transición de estado no permitida');
  if (requiresCancellationReason(nextStatus) && !reason.trim()) throw new Error('Motivo obligatorio al anular');

  const updated = await prisma.order.update({ where: { id: orderId }, data: { status: nextStatus } });
  await prisma.auditLog.create({
    data: {
      orderId,
      action: `STATUS_${order.status}_TO_${nextStatus}`,
      beforeJson: { status: order.status },
      afterJson: { status: updated.status },
      createdByUserId: session.user.id
    }
  });
  if (reason.trim()) {
    await prisma.comment.create({ data: { orderId, body: reason, createdByUserId: session.user.id } });
  }

  revalidatePath(`/ordenes/${orderId}`);
}

export async function createDeliverableAction(formData: FormData) {
  const session = await getAuthSession();
  if (!session?.user?.id) throw new Error('No autorizado');

  const parsed = deliverableSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error(parsed.error.errors[0].message);

  const d = await prisma.deliverable.create({
    data: {
      ...parsed.data,
      plannedDate: new Date(parsed.data.plannedDate)
    }
  });

  await prisma.auditLog.create({
    data: {
      orderId: d.orderId,
      action: 'DELIVERABLE_CREATED',
      afterJson: d as any,
      createdByUserId: session.user.id
    }
  });

  revalidatePath(`/ordenes/${d.orderId}`);
}

export async function addCommentAction(formData: FormData) {
  const session = await getAuthSession();
  if (!session?.user?.id) throw new Error('No autorizado');
  const orderId = String(formData.get('orderId'));
  const body = String(formData.get('body'));
  if (!body.trim()) throw new Error('Comentario vacío');
  await prisma.comment.create({ data: { orderId, body, createdByUserId: session.user.id } });
  revalidatePath(`/ordenes/${orderId}`);
}
