import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { decodeEvent, DecodeStatus } from '@orders-app/contracts';
import { ORDERS_TOPIC, OrderCreatedV1 } from '@orders-app/contracts/orders';

import { NotificationsService } from '../../notifications.service';

@Controller()
export class KafkaOrderConsumer {
  private readonly logger = new Logger(KafkaOrderConsumer.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern(ORDERS_TOPIC)
  handleOrderEvent(@Payload() message: unknown): void {
    const result = decodeEvent(message, OrderCreatedV1);

    switch (result.status) {
      case DecodeStatus.OK:
        return this.notificationsService.handleOrderCreated(result.event.data);
      case DecodeStatus.IGNORED:
        return;
      case DecodeStatus.INVALID:
        this.logger.warn(`Skipping event: ${result.reason}`);
        return;
    }
  }
}
