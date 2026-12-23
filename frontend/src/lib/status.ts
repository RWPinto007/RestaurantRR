export const STATUS_STEPS = [
  { key: 'pending_payment', label: 'Awaiting payment' },
  { key: 'confirmed', label: 'Order confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'out_for_delivery', label: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export function statusLabel(status: string) {
  return STATUS_STEPS.find((step) => step.key === status)?.label || status;
}
