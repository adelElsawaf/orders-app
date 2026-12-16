import { Injectable } from '@nestjs/common';

import { ProductStatsRepository } from './product-stats.repository';
import { OrderCreatedEvent } from './interfaces/order-created-event.interface';

@Injectable()
export class ProductStatsService {
  constructor(
    private readonly productStatsRepository: ProductStatsRepository,
  ) {}

  async handleOrderCreated(
    eventId: string,
    order: OrderCreatedEvent,
  ): Promise<void> {
    if (order.items.length === 0) return;

    await this.productStatsRepository.incrementForOrderOnce(
      eventId,
      order.items,
    );
  }
}
