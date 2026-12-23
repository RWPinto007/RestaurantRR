export const TAX_RATE = 0.08;
export const DELIVERY_FEE = 2.99;
export const PROMO_CODES: Record<string, number> = {
  WELCOME10: 0.1,
  BURGER5: 0.05,
};

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function calculatePricing(params: {
  items: { price: number; quantity: number }[];
  orderType: 'delivery' | 'pickup';
  promoCode?: string;
}) {
  const subtotal = roundMoney(
    params.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const promo = params.promoCode?.trim().toUpperCase();
  const discountRate = promo ? PROMO_CODES[promo] || 0 : 0;
  const discount = roundMoney(subtotal * discountRate);
  const taxable = roundMoney(subtotal - discount);
  const tax = roundMoney(taxable * TAX_RATE);
  const deliveryFee = params.orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = roundMoney(taxable + tax + deliveryFee);

  return {
    subtotal,
    discount,
    tax,
    deliveryFee,
    total,
    promoCode: discountRate > 0 ? promo : undefined,
  };
}
