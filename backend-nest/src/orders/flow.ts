export enum OrderStatus {
  RECEIVED = 'received',
  PREPARING = 'preparing',
  READY = 'ready',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

const DELIVERY_FLOW = [
  OrderStatus.RECEIVED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.COMPLETED,
];

const PICKUP_FLOW = [
  OrderStatus.RECEIVED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.COMPLETED,
];

export function statusFlow(orderType: 'delivery' | 'pickup'): OrderStatus[] {
  return orderType === 'delivery' ? DELIVERY_FLOW : PICKUP_FLOW;
}

export function nextStatus(
  orderType: 'delivery' | 'pickup',
  status: OrderStatus,
): OrderStatus | null {
  const steps = statusFlow(orderType);
  const index = steps.indexOf(status);
  if (index < 0 || index === steps.length - 1) return null;
  return steps[index + 1];
}
