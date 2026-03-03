import { OrderStatus } from '@prisma/client';

const transitions: Record<OrderStatus, OrderStatus[]> = {
  Registrada: ['En_Ejecucion', 'Anulada'],
  En_Ejecucion: ['Entregada', 'Anulada'],
  Entregada: ['Facturada', 'Anulada'],
  Facturada: ['Cerrada', 'Anulada'],
  Cerrada: ['Anulada'],
  Anulada: []
};

export function canTransition(current: OrderStatus, next: OrderStatus) {
  return transitions[current].includes(next);
}

export function requiresCancellationReason(next: OrderStatus) {
  return next === 'Anulada';
}

export function getOrderRiskFlags(status: OrderStatus, dueDate: Date, now = new Date()) {
  const ms = dueDate.getTime() - now.getTime();
  const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
  const closedLike = status === 'Entregada' || status === 'Cerrada';
  const enRiesgo = days <= 7 && days >= 0 && !closedLike;
  const atrasado = days < 0 && !closedLike;
  return { enRiesgo, atrasado };
}
