import {
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from '../schemas/payment.schema';

export class CardTokenDto {
  @IsString()
  @MinLength(2)
  brand: string;

  @IsString()
  @Matches(/^\d{4}$/)
  last4: string;

  @IsString()
  @Matches(/^(0[1-9]|1[0-2])$/)
  expMonth: string;

  @IsString()
  @Matches(/^\d{2}$/)
  expYear: string;

  @IsString()
  @MinLength(2)
  holderName: string;
}

export class CreatePaymentDto {
  @IsString()
  orderId: string;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @ValidateIf((dto: CreatePaymentDto) => dto.method === PaymentMethod.CARD)
  @ValidateNested()
  @Type(() => CardTokenDto)
  card?: CardTokenDto;

  @ValidateIf((dto: CreatePaymentDto) => dto.method === PaymentMethod.MBWAY)
  @IsString()
  @MinLength(9)
  @MaxLength(20)
  walletPhone?: string;

  @IsOptional()
  @IsString()
  customerEmail?: string;
}

export class ConfirmPaymentDto {
  @IsString()
  paymentId: string;

  @IsOptional()
  @IsString()
  confirmationCode?: string;
}
