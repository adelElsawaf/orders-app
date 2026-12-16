import { OrderItemResponse } from './order-item.response.dto';
import { OrderResponse } from './order.response.dto';

export class CreateOrderResponseDto extends OrderResponse {
  items: OrderItemResponse[];
}
