import { Injectable } from '@nestjs/common';

import { ProductStatsRepository } from './product-stats.repository';
import { OrderCreatedV1Payload } from '@orders-app/contracts/orders';

@Injectable()
export class ProductStatsService {
  constructor(
    private readonly productStatsRepository: ProductStatsRepository,
  ) {}

  async handleOrderCreated(
    eventId: string,
    order: OrderCreatedV1Payload,
  ): Promise<void> {
    if (order.items.length === 0) return;

    await this.productStatsRepository.incrementForOrderOnce(
      eventId,
      order.items,
    );
  }
}
