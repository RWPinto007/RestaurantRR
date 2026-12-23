export const TAX_RATE = 0.08;
export const DELIVERY_FEE = 2.99;

export type OrderType = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'card' | 'biometric';

export function formatMoney(value: number) {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(value);
}

export function quote(subtotal: number, orderType: OrderType) {
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = Math.round((subtotal + tax + deliveryFee) * 100) / 100;
  return { subtotal: Math.round(subtotal * 100) / 100, tax, deliveryFee, total };
}
