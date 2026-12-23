import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

export enum PaymentMethod {
  CARD = 'card',
  APPLE_PAY = 'apple_pay',
  GOOGLE_PAY = 'google_pay',
  PAYPAL = 'paypal',
  MBWAY = 'mbway',
  CASH_ON_DELIVERY = 'cash_on_delivery',
  PAY_AT_PICKUP = 'pay_at_pickup',
}

export enum PaymentRecordStatus {
  REQUIRES_CONFIRMATION = 'requires_confirmation',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Payment {
  id: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Order' })
  orderId: Types.ObjectId;

  @Prop({ required: true, enum: PaymentMethod })
  method: PaymentMethod;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({
    default: PaymentRecordStatus.REQUIRES_CONFIRMATION,
    enum: PaymentRecordStatus,
  })
  status: PaymentRecordStatus;

  @Prop({ required: true, unique: true })
  providerRef: string;

  @Prop()
  last4?: string;

  @Prop()
  brand?: string;

  @Prop()
  walletPhone?: string;

  @Prop()
  failureReason?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
