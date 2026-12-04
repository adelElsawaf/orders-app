import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

import { OrderEvent } from '../../enums/order-event.enum';
import type { OrderEventMessage } from '../../interfaces/order-event-message.interface';
import { NotificationsService } from '../../notifications.service';
import { ORDERS_TOPIC } from './constants/order-topics.constants';

@Controller()
export class KafkaOrderConsumer {
  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern(ORDERS_TOPIC)
  handleOrderEvent(@Payload() message: OrderEventMessage): void {
    if (message.event === OrderEvent.CREATED) {
      this.notificationsService.handleOrderCreated(message.data);
    }
  }
}
