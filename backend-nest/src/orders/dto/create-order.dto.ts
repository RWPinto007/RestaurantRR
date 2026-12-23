import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class OrderLineDto {
  @IsString()
  @IsNotEmpty()
  slug: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  quantity: number;

  @IsOptional()
  @IsIn(['suave', 'medio', 'picante'])
  spice?: 'suave' | 'medio' | 'picante';
}

export class CreateOrderDto {
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => OrderLineDto)
  items: OrderLineDto[];

  @IsIn(['delivery', 'pickup'])
  orderType: 'delivery' | 'pickup';

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  customerName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(7)
  @MaxLength(20)
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  zipCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  instructions?: string;

  @IsIn(['mbway', 'multibanco', 'card', 'cash', 'biometric'])
  paymentMethod: 'mbway' | 'multibanco' | 'card' | 'cash' | 'biometric';
}
