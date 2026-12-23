import { formatMoney } from '../lib/money';

interface CartItemProps {
  item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
  };
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  return (
    <div className="border-b border-gray-100 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-gray-800">{item.name}</h3>
          <p className="text-sm text-gray-600">{formatMoney(item.price)} each</p>
        </div>
        <p className="shrink-0 font-semibold">
          {formatMoney(item.price * item.quantity)}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            className="h-8 w-8 rounded-full bg-gray-100"
          >
            -
          </button>
          <span className="w-6 text-center">{item.quantity}</span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            className="h-8 w-8 rounded-full bg-gray-100"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="text-sm text-red-600"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
