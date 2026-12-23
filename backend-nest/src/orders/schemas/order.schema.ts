import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { OrderStatus } from '../flow';

export type OrderDocument = Order & Document;

@Schema({ _id: false })
export class OrderLine {
  @Prop({ required: true })
  slug: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  price: number;

  @Prop()
  spice?: string;
}

export const OrderLineSchema = SchemaFactory.createForClass(OrderLine);

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true, unique: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId?: Types.ObjectId;

  @Prop({ required: true })
  customerName: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true, enum: ['delivery', 'pickup'] })
  orderType: 'delivery' | 'pickup';

  @Prop()
  address?: string;

  @Prop()
  city?: string;

  @Prop()
  zipCode?: string;

  @Prop()
  instructions?: string;

  @Prop({ required: true, type: [OrderLineSchema] })
  items: OrderLine[];

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true })
  tax: number;

  @Prop({ required: true })
  deliveryFee: number;

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ required: true, enum: ['mbway', 'multibanco', 'card', 'cash', 'biometric'] })
  paymentMethod: 'mbway' | 'multibanco' | 'card' | 'cash' | 'biometric';

  @Prop({ default: 'due_on_receipt', enum: ['pending', 'due_on_receipt'] })
  paymentStatus: 'pending' | 'due_on_receipt';

  @Prop({ default: OrderStatus.RECEIVED, enum: OrderStatus })
  status: OrderStatus;

  createdAt?: Date;
  updatedAt?: Date;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
