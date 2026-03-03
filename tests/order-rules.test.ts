import { describe, expect, it } from 'vitest';
import { canTransition, getOrderRiskFlags } from '@/lib/order-rules';
import { deliverableSchema, orderSchema } from '@/lib/validations';

describe('reglas de estado', () => {
  it('permite transición secuencial', () => {
    expect(canTransition('Registrada', 'En_Ejecucion')).toBe(true);
    expect(canTransition('Registrada', 'Facturada')).toBe(false);
  });

  it('calcula riesgo y atraso', () => {
    expect(getOrderRiskFlags('En_Ejecucion', new Date(Date.now() + 3 * 86400000)).enRiesgo).toBe(true);
    expect(getOrderRiskFlags('En_Ejecucion', new Date(Date.now() - 86400000)).atrasado).toBe(true);
  });
});

describe('validaciones', () => {
  it('valida orden mínima', () => {
    expect(orderSchema.safeParse({
      type: 'OC',
      number: '1',
      year: 2024,
      entityId: 'x',
      description: 'Compra de equipos',
      currency: 'PEN',
      amount: 100,
      status: 'Registrada',
      startDate: '2024-01-01',
      dueDate: '2024-01-10',
      ownerUserId: 'u1'
    }).success).toBe(true);
  });

  it('requiere notas para observado', () => {
    expect(deliverableSchema.safeParse({
      orderId: '1', name: 'Doc', description: 'Desc', plannedDate: '2024-01-01', status: 'Observado'
    }).success).toBe(false);
  });
});
