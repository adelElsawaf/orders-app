import { Type } from 'class-transformer';

import { IsId } from '../../../common/decorators/is-id.decorator';

export class GetUserOrdersParamsRequestDto {
  @Type(() => Number)
  @IsId()
  userId: number;
}
