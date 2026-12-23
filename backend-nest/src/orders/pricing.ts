export const TAX_RATE = 0.08;
export const DELIVERY_FEE = 2.99;

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function quote(subtotal: number, orderType: 'delivery' | 'pickup') {
  const tax = roundMoney(subtotal * TAX_RATE);
  const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = roundMoney(subtotal + tax + deliveryFee);
  return { subtotal: roundMoney(subtotal), tax, deliveryFee, total };
}
