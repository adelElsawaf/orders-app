import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, ValidateNested } from 'class-validator';

import { IsId } from '../../../common/decorators/is-id.decorator';
import { CreateOrderItemRequestDto } from './create-order-item.request.dto';

export class CreateOrderRequestDto {
  @IsId()
  userId: number;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemRequestDto)
  items: CreateOrderItemRequestDto[];
}
