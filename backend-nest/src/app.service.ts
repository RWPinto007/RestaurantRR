import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: "Tio Waldner's Burger API",
      status: 'ok',
      docs: {
        menu: '/menu',
        orders: '/orders',
        payments: '/payments/methods',
        health: '/health',
      },
    };
  }

  getHealth() {
    return { status: 'ok', uptime: process.uptime() };
  }
}
