import { OrderCreatedV1Item } from './order-created-item.interface';

export interface OrderCreatedV1Payload {
  orderId: number;
  userId: number;
  totalAmount: string;
  items: OrderCreatedV1Item[];
}
