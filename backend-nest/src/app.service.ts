import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      service: "Tio Waldner's Burger API",
      status: 'ok',
    };
  }
}
