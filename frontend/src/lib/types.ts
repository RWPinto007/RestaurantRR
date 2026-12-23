export type User = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  defaultAddress?: {
    address?: string;
    city?: string;
    zipCode?: string;
  };
};

export type MenuItem = {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  price: number;
  image?: string;
  category: 'burgers' | 'sides' | 'drinks' | 'desserts';
  available: boolean;
  featured?: boolean;
  vegetarian?: boolean;
  spicy?: boolean;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  _id?: string;
  id?: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: { name: string; quantity: number; price: number }[];
  orderType: 'delivery' | 'pickup';
  deliveryInfo: {
    name: string;
    phone: string;
    address?: string;
    city?: string;
    zipCode?: string;
    instructions?: string;
  };
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
  estimatedMinutes: number;
  timeline: { status: string; at: string; note?: string }[];
  createdAt?: string;
};

export type PaymentMethod = {
  id: string;
  label: string;
  prepaid: boolean;
  description: string;
};
