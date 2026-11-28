
import { OrderStatus } from '../../enums/order-status.enum';

export class OrderResponse {
  id: number;
  userId: number;
  status: OrderStatus;
  totalAmount: string;
  createdAt: Date;
  updatedAt: Date;
}
