import { z } from 'zod';

export const orderSchema = z.object({
  type: z.enum(['OC', 'OS']),
  number: z.string().min(1),
  year: z.coerce.number().int().min(2020),
  entityId: z.string().min(1),
  description: z.string().min(5),
  currency: z.enum(['PEN', 'USD']),
  amount: z.coerce.number().positive(),
  status: z.enum(['Registrada', 'En_Ejecucion', 'Entregada', 'Facturada', 'Cerrada', 'Anulada']),
  startDate: z.string().min(1),
  dueDate: z.string().min(1),
  ownerUserId: z.string().min(1)
});

export const deliverableSchema = z.object({
  orderId: z.string().min(1),
  name: z.string().min(2),
  description: z.string().min(2),
  plannedDate: z.string().min(1),
  status: z.enum(['Pendiente', 'Entregado', 'Observado', 'Aprobado']),
  notes: z.string().optional()
}).refine((v) => !(v.status === 'Observado' && !v.notes?.trim()), {
  message: 'Comentario obligatorio para Observado',
  path: ['notes']
});
