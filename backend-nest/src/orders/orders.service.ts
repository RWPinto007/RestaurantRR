import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Order,
  OrderDocument,
  OrderStatus,
  OrderType,
  PaymentStatus,
} from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { MenuService } from '../menu/menu.service';
import { calculatePricing } from './pricing';
import { DeliveryGateway } from '../delivery/delivery.gateway';
import { AuthUser } from '../auth/jwt-auth.guard';
import { docId } from '../common/doc-id';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    private readonly menuService: MenuService,
    private readonly deliveryGateway: DeliveryGateway,
  ) {}

  async create(dto: CreateOrderDto, user?: AuthUser) {
    if (dto.orderType === OrderType.DELIVERY) {
      if (!dto.deliveryInfo.address || !dto.deliveryInfo.city) {
        throw new BadRequestException(
          'Delivery orders require an address and city',
        );
      }
    }

    const menuItems = await this.menuService.findByIds(
      dto.items.map((item) => item.menuItemId),
    );
    const menuMap = new Map(menuItems.map((item) => [docId(item), item]));

    const items = dto.items.map((line) => {
      const menuItem = menuMap.get(line.menuItemId);
      if (!menuItem || !menuItem.available) {
        throw new BadRequestException(
          `Menu item ${line.menuItemId} is unavailable`,
        );
      }
      return {
        menuItemId: menuItem._id,
        name: menuItem.title,
        quantity: line.quantity,
        price: menuItem.price,
      };
    });

    const pricing = calculatePricing({
      items,
      orderType: dto.orderType,
      promoCode: dto.promoCode,
    });

    const created = await this.orderModel.create({
      orderNumber: this.generateOrderNumber(),
      userId: user?.sub ? new Types.ObjectId(user.sub) : undefined,
      customerName: dto.deliveryInfo.name,
      customerEmail: dto.customerEmail.toLowerCase(),
      customerPhone: dto.deliveryInfo.phone,
      items,
      orderType: dto.orderType,
      deliveryInfo: dto.deliveryInfo,
      status: OrderStatus.PENDING_PAYMENT,
      paymentStatus: PaymentStatus.UNPAID,
      notes: dto.notes,
      estimatedMinutes: dto.orderType === OrderType.DELIVERY ? 40 : 20,
      timeline: [{ status: OrderStatus.PENDING_PAYMENT, at: new Date() }],
      ...pricing,
    });

    return created;
  }

  async findById(id: string) {
    const order = Types.ObjectId.isValid(id)
      ? await this.orderModel.findById(id).exec()
      : await this.orderModel.findOne({ orderNumber: id.toUpperCase() }).exec();
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async findMine(userId: string) {
    return this.orderModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findAll() {
    return this.orderModel.find().sort({ createdAt: -1 }).limit(200).exec();
  }

  assertCanView(order: OrderDocument, user?: AuthUser, email?: string) {
    if (user?.role === 'admin') {
      return;
    }
    if (user?.sub && order.userId && order.userId.toString() === user.sub) {
      return;
    }
    if (email && order.customerEmail === email.toLowerCase()) {
      return;
    }
    if (!order.userId && !user) {
      return;
    }
    throw new ForbiddenException('You cannot view this order');
  }

  async updateStatus(id: string, status: OrderStatus, note?: string) {
    const order = await this.findById(id);
    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Cancelled orders cannot be updated');
    }
    order.status = status;
    order.timeline.push({ status, at: new Date(), note });
    if (
      status === OrderStatus.DELIVERED &&
      order.paymentStatus === PaymentStatus.DUE_ON_FULFILLMENT
    ) {
      order.paymentStatus = PaymentStatus.PAID;
    }
    await order.save();
    this.deliveryGateway.emitOrderUpdate(order);
    return order;
  }

  async markPayment(
    orderId: string,
    data: {
      paymentStatus: PaymentStatus;
      paymentMethod: string;
      paymentId: string;
      nextStatus?: OrderStatus;
    },
  ) {
    const order = await this.findById(orderId);
    order.paymentStatus = data.paymentStatus;
    order.paymentMethod = data.paymentMethod;
    order.paymentId = data.paymentId;
    if (data.nextStatus) {
      order.status = data.nextStatus;
      order.timeline.push({ status: data.nextStatus, at: new Date() });
    }
    await order.save();
    this.deliveryGateway.emitOrderUpdate(order);
    return order;
  }

  private generateOrderNumber() {
    const stamp = Date.now().toString().slice(-6);
    const rand = Math.floor(Math.random() * 90 + 10);
    return `TW-${stamp}${rand}`;
  }
}
