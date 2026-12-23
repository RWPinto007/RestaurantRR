import type { OrderType, PaymentMethod } from '../lib/pricing';
import type { TrackedOrder } from '../lib/orders';
import api from './api';

export interface PlaceOrderInput {
  items: { slug: string; quantity: number; spice?: string }[];
  orderType: OrderType;
  customerName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  zipCode?: string;
  instructions?: string;
  paymentMethod: PaymentMethod;
}

export const placeOrder = (data: PlaceOrderInput) =>
  api.post<TrackedOrder>('/orders', data).then((res) => res.data);

export const trackOrder = (orderNumber: string) =>
  api.get<TrackedOrder>(`/orders/track/${encodeURIComponent(orderNumber)}`).then((res) => res.data);

export const listOrders = () => api.get<TrackedOrder[]>('/orders').then((res) => res.data);

export const updateOrderStatus = (orderNumber: string, status: string) =>
  api.patch<TrackedOrder>(`/orders/${encodeURIComponent(orderNumber)}/status`, { status }).then((res) => res.data);
