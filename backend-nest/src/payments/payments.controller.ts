import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, ConfirmPaymentDto } from './dto/create-payment.dto';
import { OptionalJwtGuard } from '../auth/optional-jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/jwt-auth.guard';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('methods')
  methods() {
    return this.paymentsService.listMethods();
  }

  @UseGuards(OptionalJwtGuard)
  @Post()
  create(@Body() dto: CreatePaymentDto, @CurrentUser() user?: AuthUser) {
    return this.paymentsService.create(dto, user);
  }

  @UseGuards(OptionalJwtGuard)
  @Post('confirm')
  confirm(@Body() dto: ConfirmPaymentDto, @CurrentUser() user?: AuthUser) {
    return this.paymentsService.confirm(dto, user);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.paymentsService.findById(id);
  }
}
