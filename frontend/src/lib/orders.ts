import type { OrderType } from './pricing';

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export interface OrderLine {
  slug: string;
  name: string;
  quantity: number;
  price: number;
  spice?: string;
}

export interface TrackedOrder {
  orderNumber: string;
  status: OrderStatus;
  orderType: OrderType;
  customerName: string;
  items: OrderLine[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  totalPrice: number;
  paymentMethod: 'mbway' | 'multibanco' | 'card' | 'cash' | 'biometric';
  paymentStatus: string;
  address: string;
  city: string;
  zipCode: string;
  createdAt?: string;
  email?: string;
  phone?: string;
  instructions?: string;
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  received: 'Order received',
  preparing: 'Preparing',
  ready: 'Ready',
  out_for_delivery: 'Out for delivery',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function statusSteps(orderType: OrderType): OrderStatus[] {
  if (orderType === 'pickup') return ['received', 'preparing', 'ready', 'completed'];
  return ['received', 'preparing', 'ready', 'out_for_delivery', 'completed'];
}

export function nextStatus(order: TrackedOrder): OrderStatus | null {
  if (order.status === 'completed' || order.status === 'cancelled') return null;
  const steps = statusSteps(order.orderType);
  const index = steps.indexOf(order.status);
  return steps[index + 1] ?? null;
}
