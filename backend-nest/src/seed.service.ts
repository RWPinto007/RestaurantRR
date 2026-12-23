import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MenuService } from './menu/menu.service';
import { UsersService } from './users/users.service';
import { DEMO_MENU, DEMO_USERS } from './seed-data';
import { UserRole } from './users/schemas/user.schema';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly menuService: MenuService,
    private readonly usersService: UsersService,
  ) {}

  async onModuleInit() {
    const enabled = this.configService.get<string>('SEED_ON_BOOT') !== 'false';
    if (!enabled) {
      return;
    }
    await this.seed();
  }

  async seed() {
    const menuCount = await this.menuService.count();
    if (menuCount === 0) {
      for (const item of DEMO_MENU) {
        await this.menuService.create(item);
      }
      this.logger.log(`Seeded ${DEMO_MENU.length} menu items`);
    }

    for (const user of DEMO_USERS) {
      const existing = await this.usersService.findByEmail(user.email);
      if (!existing) {
        await this.usersService.createUser({
          name: user.name,
          email: user.email,
          password: user.password,
          phone: user.phone,
          role: user.role === 'admin' ? UserRole.ADMIN : UserRole.USER,
        });
        this.logger.log(`Seeded user ${user.email}`);
      }
    }
  }
}
