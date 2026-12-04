import { OrderEvent } from '../enums/order-event.enum';
import { OrderCreatedEvent } from './order-created-event.interface';

export interface OrderEventMessage {
  id: string;
  event: OrderEvent;
  data: OrderCreatedEvent;
}
