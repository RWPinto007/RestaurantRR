export const TAX_RATE = 0.08;
export const DELIVERY_FEE = 2.99;

export type OrderType = 'delivery' | 'pickup';
export type PaymentMethod = 'mbway' | 'multibanco' | 'card' | 'cash' | 'biometric';

export const PAYMENT_METHODS: { id: Exclude<PaymentMethod, 'biometric'>; label: string; hint: string }[] = [
  {
    id: 'mbway',
    label: 'MB WAY',
    hint: 'O restaurante envia o pedido MB WAY para o telemóvel desta encomenda. Aceitas o pagamento na app.',
  },
  {
    id: 'multibanco',
    label: 'Multibanco',
    hint: 'O restaurante envia a entidade e a referência. Pagas no Multibanco ou no homebanking.',
  },
  {
    id: 'card',
    label: 'Cartão',
    hint: 'Visa ou Mastercard no terminal, na entrega ou no balcão. O número do cartão não fica guardado.',
  },
  {
    id: 'cash',
    label: 'Dinheiro',
    hint: 'Pagas em numerário na entrega ou quando levantas a encomenda.',
  },
];

export function paymentLabel(method: string) {
  return PAYMENT_METHODS.find((item) => item.id === method)?.label ?? (method === 'biometric' ? 'Confirmação na app' : method);
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(value);
}

export function quote(subtotal: number, orderType: OrderType) {
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = Math.round((subtotal + tax + deliveryFee) * 100) / 100;
  return { subtotal: Math.round(subtotal * 100) / 100, tax, deliveryFee, total };
}
