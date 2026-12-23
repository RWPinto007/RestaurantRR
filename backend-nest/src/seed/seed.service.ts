import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CATALOG } from '../menu/catalog';
import { Menu, MenuDocument } from '../menu/schemas/menu.schema';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import { UserRole } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(Menu.name) private menuModel: Model<MenuDocument>,
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    private usersService: UsersService,
  ) {}

  async onModuleInit() {
    if (process.env.NODE_ENV === 'test' || process.env.SEED_ON_BOOT === 'false') return;
    await this.run();
  }

  async run() {
    await this.menuModel.deleteMany({ $or: [{ slug: { $exists: false } }, { slug: '' }] });
    for (const item of CATALOG) {
      await this.menuModel.updateOne({ slug: item.slug }, { $set: item }, { upsert: true });
    }
    this.logger.log(`Menu catalog synced (${CATALOG.length} items)`);

    const removed = await this.orderModel.deleteMany({ orderNumber: { $exists: false } });
    if (removed.deletedCount) {
      this.logger.log(`Removed ${removed.deletedCount} prototype orders`);
    }

    if (process.env.SEED_DEMO_USERS !== 'false') {
      await this.ensureUser('Demo Guest', 'demo@tiowaldner.com', 'password123', UserRole.USER);
      await this.ensureUser('Kitchen', 'kitchen@tiowaldner.com', 'kitchen123', UserRole.ADMIN);
    }
  }

  private async ensureUser(name: string, email: string, password: string, role: UserRole) {
    const existing = await this.usersService.findByEmail(email);
    if (existing) return;
    await this.usersService.createUser({ name, email, password, role });
    this.logger.log(`Created ${role} account ${email}`);
  }
}
