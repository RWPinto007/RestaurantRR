import { quote } from './pricing';
import { nextStatus, OrderStatus } from './flow';

describe('order pricing', () => {
  it('adds tax and a delivery fee', () => {
    expect(quote(10, 'delivery')).toEqual({
      subtotal: 10,
      tax: 0.8,
      deliveryFee: 2.99,
      total: 13.79,
    });
  });

  it('skips the delivery fee for pickup', () => {
    expect(quote(10, 'pickup').deliveryFee).toBe(0);
  });
});

describe('order flow', () => {
  it('sends delivery orders out before they are completed', () => {
    expect(nextStatus('delivery', OrderStatus.READY)).toBe(OrderStatus.OUT_FOR_DELIVERY);
  });

  it('completes pickup orders when they are ready', () => {
    expect(nextStatus('pickup', OrderStatus.READY)).toBe(OrderStatus.COMPLETED);
    expect(nextStatus('pickup', OrderStatus.COMPLETED)).toBeNull();
  });
});
