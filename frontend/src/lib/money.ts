export const TAX_RATE = 0.08;
export const DELIVERY_FEE = 2.99;

export function formatMoney(value: number) {
  return `$${value.toFixed(2)}`;
}

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function cartTotals(
  items: { price: number; quantity: number }[],
  orderType: 'delivery' | 'pickup' = 'delivery',
  promoCode?: string,
) {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const promo = promoCode?.trim().toUpperCase();
  const rate = promo === 'WELCOME10' ? 0.1 : promo === 'BURGER5' ? 0.05 : 0;
  const discount = roundMoney(subtotal * rate);
  const taxable = roundMoney(subtotal - discount);
  const tax = roundMoney(taxable * TAX_RATE);
  const deliveryFee = orderType === 'delivery' && items.length > 0 ? DELIVERY_FEE : 0;
  const total = roundMoney(taxable + tax + deliveryFee);
  return { subtotal, discount, tax, deliveryFee, total };
}
