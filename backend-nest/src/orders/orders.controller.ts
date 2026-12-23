import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AdminGuard, AuthUser, JwtAuthGuard, OptionalJwtGuard } from '../auth/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(OptionalJwtGuard)
  @Post()
  create(@Req() req: { user?: AuthUser }, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(dto, req.user?.id);
  }

  @Get('track/:orderNumber')
  track(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.findByNumber(orderNumber);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get()
  list() {
    return this.ordersService.listRecent();
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':orderNumber/status')
  updateStatus(@Param('orderNumber') orderNumber: string, @Body() dto: UpdateStatusDto) {
    return this.ordersService.advance(orderNumber, dto.status);
  }
}
