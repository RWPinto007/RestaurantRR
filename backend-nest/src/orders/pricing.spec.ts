import { calculatePricing } from './pricing';

describe('calculatePricing', () => {
  it('adds tax and delivery for delivery orders', () => {
    const result = calculatePricing({
      items: [{ price: 10, quantity: 2 }],
      orderType: 'delivery',
    });

    expect(result.subtotal).toBe(20);
    expect(result.tax).toBe(1.6);
    expect(result.deliveryFee).toBe(2.99);
    expect(result.total).toBe(24.59);
  });

  it('applies a promo code before tax', () => {
    const result = calculatePricing({
      items: [{ price: 10, quantity: 1 }],
      orderType: 'pickup',
      promoCode: 'welcome10',
    });

    expect(result.discount).toBe(1);
    expect(result.tax).toBe(0.72);
    expect(result.deliveryFee).toBe(0);
    expect(result.total).toBe(9.72);
    expect(result.promoCode).toBe('WELCOME10');
  });
});
