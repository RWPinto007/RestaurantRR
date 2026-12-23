import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';
import {
  Payment,
  PaymentDocument,
  PaymentMethod,
  PaymentRecordStatus,
} from './schemas/payment.schema';
import { CreatePaymentDto, ConfirmPaymentDto } from './dto/create-payment.dto';
import { OrdersService } from '../orders/orders.service';
import {
  OrderStatus,
  OrderType,
  PaymentStatus,
} from '../orders/schemas/order.schema';
import { AuthUser } from '../auth/jwt-auth.guard';
import { docId } from '../common/doc-id';

const PREPAID_METHODS = new Set([
  PaymentMethod.CARD,
  PaymentMethod.APPLE_PAY,
  PaymentMethod.GOOGLE_PAY,
  PaymentMethod.PAYPAL,
  PaymentMethod.MBWAY,
]);

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
    private readonly ordersService: OrdersService,
  ) {}

  listMethods() {
    return [
      {
        id: PaymentMethod.CARD,
        label: 'Credit or debit card',
        prepaid: true,
        description: 'Visa, Mastercard, and Amex. Card numbers stay on the device.',
      },
      {
        id: PaymentMethod.APPLE_PAY,
        label: 'Apple Pay',
        prepaid: true,
        description: 'Confirm with Apple Pay on supported phones and browsers.',
      },
      {
        id: PaymentMethod.GOOGLE_PAY,
        label: 'Google Pay',
        prepaid: true,
        description: 'Confirm with Google Pay on supported phones and browsers.',
      },
      {
        id: PaymentMethod.PAYPAL,
        label: 'PayPal',
        prepaid: true,
        description: 'Approve the payment in the PayPal sandbox flow.',
      },
      {
        id: PaymentMethod.MBWAY,
        label: 'MB Way',
        prepaid: true,
        description: 'Approve the payment on the phone linked to MB Way.',
      },
      {
        id: PaymentMethod.CASH_ON_DELIVERY,
        label: 'Cash on delivery',
        prepaid: false,
        description: 'Pay the courier when the order arrives.',
      },
      {
        id: PaymentMethod.PAY_AT_PICKUP,
        label: 'Pay at pickup',
        prepaid: false,
        description: 'Pay at the restaurant when you collect the order.',
      },
    ];
  }

  async create(dto: CreatePaymentDto, user?: AuthUser) {
    const order = await this.ordersService.findById(dto.orderId);
    this.ordersService.assertCanView(order, user, dto.customerEmail);

    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('This order is already paid');
    }
    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Cancelled orders cannot be paid');
    }

    this.assertMethodAllowed(dto.method, order.orderType);

    if (dto.method === PaymentMethod.CARD) {
      this.assertCardToken(dto);
    }

    const payment = await this.paymentModel.create({
      orderId: order._id,
      method: dto.method,
      amount: order.total,
      currency: 'USD',
      status: PaymentRecordStatus.REQUIRES_CONFIRMATION,
      providerRef: `pay_${randomUUID()}`,
      last4: dto.card?.last4,
      brand: dto.card?.brand,
      walletPhone: dto.walletPhone,
    });

    if (
      dto.method === PaymentMethod.CASH_ON_DELIVERY ||
      dto.method === PaymentMethod.PAY_AT_PICKUP
    ) {
      return this.finalize(payment, docId(order), {
        paymentStatus: PaymentStatus.DUE_ON_FULFILLMENT,
        nextStatus: OrderStatus.CONFIRMED,
      });
    }

    await this.ordersService.markPayment(docId(order), {
      paymentStatus: PaymentStatus.PENDING,
      paymentMethod: dto.method,
      paymentId: docId(payment),
    });

    return {
      payment,
      requiresConfirmation: PREPAID_METHODS.has(dto.method),
      sandbox: true,
      nextAction: this.nextAction(dto.method),
    };
  }

  async confirm(dto: ConfirmPaymentDto, user?: AuthUser) {
    const payment = await this.paymentModel.findById(dto.paymentId).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.status === PaymentRecordStatus.SUCCEEDED) {
      const order = await this.ordersService.findById(payment.orderId.toString());
      return { payment, order };
    }

    const order = await this.ordersService.findById(payment.orderId.toString());
    this.ordersService.assertCanView(order, user, order.customerEmail);

    if (!PREPAID_METHODS.has(payment.method)) {
      throw new BadRequestException('This payment method does not need confirmation');
    }

    if (
      payment.method === PaymentMethod.MBWAY &&
      dto.confirmationCode &&
      dto.confirmationCode !== '000000'
    ) {
      payment.status = PaymentRecordStatus.FAILED;
      payment.failureReason = 'MB Way confirmation was declined';
      await payment.save();
      throw new BadRequestException('MB Way confirmation was declined');
    }

    return this.finalize(payment, docId(order), {
      paymentStatus: PaymentStatus.PAID,
      nextStatus: OrderStatus.CONFIRMED,
    });
  }

  async findById(id: string) {
    const payment = await this.paymentModel.findById(id).exec();
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  private async finalize(
    payment: PaymentDocument,
    orderId: string,
    data: { paymentStatus: PaymentStatus; nextStatus: OrderStatus },
  ) {
    payment.status = PaymentRecordStatus.SUCCEEDED;
    await payment.save();
    const order = await this.ordersService.markPayment(orderId, {
      paymentStatus: data.paymentStatus,
      paymentMethod: payment.method,
      paymentId: docId(payment),
      nextStatus: data.nextStatus,
    });
    return { payment, order, requiresConfirmation: false, sandbox: true };
  }

  private assertMethodAllowed(method: PaymentMethod, orderType: OrderType) {
    if (
      method === PaymentMethod.CASH_ON_DELIVERY &&
      orderType !== OrderType.DELIVERY
    ) {
      throw new BadRequestException(
        'Cash on delivery is only available for delivery orders',
      );
    }
    if (
      method === PaymentMethod.PAY_AT_PICKUP &&
      orderType !== OrderType.PICKUP
    ) {
      throw new BadRequestException(
        'Pay at pickup is only available for pickup orders',
      );
    }
  }

  private assertCardToken(dto: CreatePaymentDto) {
    if (!dto.card) {
      throw new BadRequestException('Card token is required');
    }
    const year = 2000 + Number(dto.card.expYear);
    const month = Number(dto.card.expMonth);
    const expires = new Date(year, month, 0, 23, 59, 59);
    if (expires.getTime() < Date.now()) {
      throw new BadRequestException('Card is expired');
    }
  }

  private nextAction(method: PaymentMethod) {
    switch (method) {
      case PaymentMethod.MBWAY:
        return 'Approve the MB Way request on your phone, then confirm.';
      case PaymentMethod.PAYPAL:
        return 'Approve the PayPal sandbox payment, then confirm.';
      case PaymentMethod.APPLE_PAY:
      case PaymentMethod.GOOGLE_PAY:
        return 'Confirm the wallet payment on this device.';
      default:
        return 'Confirm the card payment to finish checkout.';
    }
  }
}
