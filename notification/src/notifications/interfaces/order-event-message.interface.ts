import { EventType } from '../enums/event-type.enum';
import { OrderCreatedEvent } from './order-created-event.interface';

export interface OrderEventMessage {
  id: string;
  event: EventType;
  data: OrderCreatedEvent;
}
