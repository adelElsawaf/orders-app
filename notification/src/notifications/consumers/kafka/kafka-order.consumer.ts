import { Controller, Logger } from '@nestjs/common';
import {
  EventPattern,
  KafkaRetriableException,
  Payload,
} from '@nestjs/microservices';
import { decodeEvent, DecodeStatus, Event } from '@orders-app/contracts';
import {
  ORDERS_TOPIC,
  OrderCreatedV1,
  OrderCreatedV1Payload,
} from '@orders-app/contracts/orders';

import { OrderCreatedInput } from '../../interfaces/order-created-input.interface';
import { NotificationsService } from '../../notifications.service';

@Controller()
export class KafkaOrderConsumer {
  private readonly logger = new Logger(KafkaOrderConsumer.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern(ORDERS_TOPIC)
  async handleCreateOrderEvent(@Payload() message: unknown): Promise<void> {
    const result = decodeEvent(message, OrderCreatedV1);

    switch (result.status) {
      case DecodeStatus.OK:
        return this.notifyOrderCreated(this.toOrderCreatedInput(result.event));
      case DecodeStatus.IGNORED:
        return;
      case DecodeStatus.INVALID:
        this.logger.warn(`Skipping event: ${result.reason}`);
        return;
    }
  }

  private async notifyOrderCreated(input: OrderCreatedInput): Promise<void> {
    try {
      await this.notificationsService.notifyOrderCreated(input);
    } catch (error) {
      const reason = `Failed to handle event ${input.eventId}, Kafka will redeliver`;
      this.logger.error(reason, (error as Error).stack);
      throw new KafkaRetriableException(reason);
    }
  }

  private toOrderCreatedInput(
    event: Event<OrderCreatedV1Payload>,
  ): OrderCreatedInput {
    const { orderId, userId, totalAmount, items } = event.data;
    return { eventId: event.id, userId, orderId, totalAmount, items };
  }
}
