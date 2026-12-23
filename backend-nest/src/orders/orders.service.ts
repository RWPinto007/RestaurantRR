import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MenuService } from '../menu/menu.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { nextStatus, OrderStatus } from './flow';
import { quote } from './pricing';
import { Order, OrderDocument } from './schemas/order.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    private menuService: MenuService,
  ) {}

  async create(dto: CreateOrderDto, userId?: string) {
    if (dto.orderType === 'delivery') {
      if (!dto.address?.trim() || !dto.city?.trim() || !dto.zipCode?.trim()) {
        throw new BadRequestException('Delivery needs a street, city, and ZIP code');
      }
    }

    const items: { slug: string; name: string; quantity: number; price: number; spice?: string }[] = [];
    for (const line of dto.items) {
      const menuItem = await this.menuService.findBySlug(line.slug);
      if (!menuItem.available) {
        throw new BadRequestException(`${menuItem.name} is sold out`);
      }
      items.push({
        slug: menuItem.slug,
        name: menuItem.name,
        quantity: line.quantity,
        price: menuItem.price,
        spice: line.spice,
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totals = quote(subtotal, dto.orderType);

    const created = await this.orderModel.create({
      orderNumber: await this.uniqueNumber(),
      userId: userId ? new Types.ObjectId(userId) : undefined,
      customerName: dto.customerName.trim(),
      email: dto.email.trim().toLowerCase(),
      phone: dto.phone.trim(),
      orderType: dto.orderType,
      address: dto.address?.trim(),
      city: dto.city?.trim(),
      zipCode: dto.zipCode?.trim(),
      instructions: dto.instructions?.trim(),
      items,
      subtotal: totals.subtotal,
      tax: totals.tax,
      deliveryFee: totals.deliveryFee,
      totalPrice: totals.total,
      paymentMethod: dto.paymentMethod,
      paymentStatus: dto.paymentMethod === 'mbway' || dto.paymentMethod === 'multibanco' ? 'pending' : 'due_on_receipt',
      status: OrderStatus.RECEIVED,
    });

    return this.present(created, true);
  }

  async findByNumber(orderNumber: string) {
    const order = await this.findDoc(orderNumber);
    return this.present(order, false);
  }

  async listRecent() {
    const orders = await this.orderModel.find().sort({ createdAt: -1 }).limit(50).exec();
    return orders.map((order) => this.present(order, true));
  }

  async advance(orderNumber: string, status: OrderStatus) {
    const order = await this.findDoc(orderNumber);
    if (order.status === OrderStatus.COMPLETED || order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('This order is already closed');
    }

    if (status !== OrderStatus.CANCELLED) {
      const expected = nextStatus(order.orderType, order.status);
      if (status !== expected) {
        throw new BadRequestException(`Move this order to ${expected}`);
      }
    }

    order.status = status;
    await order.save();
    return this.present(order, true);
  }

  private async findDoc(orderNumber: string) {
    const order = await this.orderModel.findOne({ orderNumber: orderNumber.trim().toUpperCase() }).exec();
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private async uniqueNumber(): Promise<string> {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const orderNumber = `TW-${Math.floor(100000 + Math.random() * 900000)}`;
      const exists = await this.orderModel.exists({ orderNumber });
      if (!exists) return orderNumber;
    }
    throw new BadRequestException('Could not allocate an order number');
  }

  private present(order: OrderDocument, staff: boolean) {
    const view = {
      orderNumber: order.orderNumber,
      status: order.status,
      orderType: order.orderType,
      customerName: order.customerName,
      items: order.items,
      subtotal: order.subtotal,
      tax: order.tax,
      deliveryFee: order.deliveryFee,
      totalPrice: order.totalPrice,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      address: order.address ?? '',
      city: order.city ?? '',
      zipCode: order.zipCode ?? '',
      createdAt: order.createdAt,
    };
    if (!staff) return view;
    return {
      ...view,
      email: order.email,
      phone: order.phone,
      instructions: order.instructions ?? '',
    };
  }
}
