import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

import { EventType } from '../../enums/event-type.enum';
import type { OrderEventMessage } from '../../interfaces/order-event-message.interface';
import { ProductStatsService } from '../../product-stats.service';
import { ORDERS_TOPIC } from './constants/order-topics.constants';

@Controller()
export class KafkaOrderConsumer {
  private readonly logger = new Logger(KafkaOrderConsumer.name);

  constructor(private readonly productStatsService: ProductStatsService) {}

  @EventPattern(ORDERS_TOPIC)
  async handleOrderEvent(@Payload() message: OrderEventMessage): Promise<void> {
    if (message?.event !== EventType.ORDER_CREATED) return;

    if (!this.isValidOrderCreated(message)) {
      this.logger.warn(
        `Skipping malformed order event: ${JSON.stringify(message)}`,
      );
      return;
    }

    await this.productStatsService.handleOrderCreated(message.id, message.data);
  }

  private isValidOrderCreated(message: OrderEventMessage): boolean {
    return typeof message.id === 'string' && Array.isArray(message.data?.items);
  }
}
