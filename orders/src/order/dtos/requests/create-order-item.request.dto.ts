import { IsInt, Max, Min } from 'class-validator';

import { IsId } from '../../../common/decorators/is-id.decorator';
import { MAX_PRODUCT_QUANTITY } from '../../constants/order.constants';

export class CreateOrderItemRequestDto {
  @IsId()
  productId: number;

  @IsInt()
  @Min(1)
  @Max(MAX_PRODUCT_QUANTITY)
  quantity: number;
}
