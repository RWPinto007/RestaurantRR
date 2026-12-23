import { IsIn } from 'class-validator';
import { OrderStatus } from '../flow';

export class UpdateStatusDto {
  @IsIn(Object.values(OrderStatus))
  status: OrderStatus;
}
