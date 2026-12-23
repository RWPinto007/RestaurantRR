import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

export enum OrderType {
  DELIVERY = 'delivery',
  PICKUP = 'pickup',
}

export enum OrderStatus {
  PENDING_PAYMENT = 'pending_payment',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  UNPAID = 'unpaid',
  PENDING = 'pending',
  PAID = 'paid',
  DUE_ON_FULFILLMENT = 'due_on_fulfillment',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Schema({ _id: false })
export class OrderItem {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Menu' })
  menuItemId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  price: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ _id: false })
export class DeliveryInfo {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  phone: string;

  @Prop()
  address?: string;

  @Prop()
  city?: string;

  @Prop()
  zipCode?: string;

  @Prop()
  instructions?: string;

  @Prop({ type: { lat: Number, lng: Number } })
  gps?: { lat: number; lng: number };
}

export const DeliveryInfoSchema = SchemaFactory.createForClass(DeliveryInfo);

@Schema({ _id: false })
export class StatusEvent {
  @Prop({ required: true })
  status: string;

  @Prop({ default: () => new Date() })
  at: Date;

  @Prop()
  note?: string;
}

export const StatusEventSchema = SchemaFactory.createForClass(StatusEvent);

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Order {
  id: string;

  @Prop({ required: true, unique: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId?: Types.ObjectId;

  @Prop({ required: true })
  customerName: string;

  @Prop({ required: true })
  customerEmail: string;

  @Prop({ required: true })
  customerPhone: string;

  @Prop({ required: true, type: [OrderItemSchema] })
  items: OrderItem[];

  @Prop({ required: true, enum: OrderType })
  orderType: OrderType;

  @Prop({ type: DeliveryInfoSchema, required: true })
  deliveryInfo: DeliveryInfo;

  @Prop({ default: OrderStatus.PENDING_PAYMENT, enum: OrderStatus })
  status: OrderStatus;

  @Prop({ default: PaymentStatus.UNPAID, enum: PaymentStatus })
  paymentStatus: PaymentStatus;

  @Prop()
  paymentMethod?: string;

  @Prop()
  paymentId?: string;

  @Prop({ required: true })
  subtotal: number;

  @Prop({ default: 0 })
  tax: number;

  @Prop({ default: 0 })
  deliveryFee: number;

  @Prop({ default: 0 })
  discount: number;

  @Prop()
  promoCode?: string;

  @Prop({ required: true })
  total: number;

  @Prop()
  notes?: string;

  @Prop({ default: 30 })
  estimatedMinutes: number;

  @Prop({ type: [StatusEventSchema], default: [] })
  timeline: StatusEvent[];
}

export const OrderSchema = SchemaFactory.createForClass(Order);
