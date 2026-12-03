import { IsInt, Max, Min } from 'class-validator';

export class CreateOrderItemRequestDto {
  @IsInt()
  @Min(1)
  productId: number;

  @IsInt()
  @Min(1)
  @Max(1000)
  quantity: number;
}
