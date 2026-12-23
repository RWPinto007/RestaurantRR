import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import os from 'os';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { MenuModule } from './menu/menu.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { DeliveryModule } from './delivery/delivery.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SeedService } from './seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri:
          config.get<string>('MONGO_URI') ||
          'mongodb://127.0.0.1:27017/restaurantRR',
        // Jest cannot resolve the driver's dynamic import('os') handshake metadata.
        ...(process.env.JEST_WORKER_ID ? { runtimeAdapters: { os } } : {}),
      }),
    }),
    UsersModule,
    AuthModule,
    MenuModule,
    OrdersModule,
    PaymentsModule,
    DeliveryModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService],
})
export class AppModule {}
