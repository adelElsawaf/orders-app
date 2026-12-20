import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { decodeEvent, DecodeStatus } from '@orders-app/contracts';
import { ORDERS_TOPIC, OrderCreatedV1 } from '@orders-app/contracts/orders';

import { ProductStatsService } from '../../product-stats.service';

@Controller()
export class KafkaOrderConsumer {
  private readonly logger = new Logger(KafkaOrderConsumer.name);

  constructor(private readonly productStatsService: ProductStatsService) {}

  @EventPattern(ORDERS_TOPIC)
  async handleOrderEvent(@Payload() message: unknown): Promise<void> {
    const result = decodeEvent(message, OrderCreatedV1);

    switch (result.status) {
      case DecodeStatus.OK:
        return this.productStatsService.handleOrderCreated(
          result.event.id,
          result.event.data,
        );
      case DecodeStatus.IGNORED:
        return;
      case DecodeStatus.INVALID:
        this.logger.warn(`Skipping event: ${result.reason}`);
        return;
    }
  }
}
