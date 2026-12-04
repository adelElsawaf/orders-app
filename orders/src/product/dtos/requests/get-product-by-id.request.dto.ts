import { Type } from 'class-transformer';

import { IsId } from '../../../common/decorators/is-id.decorator';

export class GetProductByIdRequestDto {
  @Type(() => Number)
  @IsId()
  productId: number;
}
