import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProductStats } from './product-stats.entity';
import { OrderCreatedEventItem } from './interfaces/order-created-event.interface';

@Injectable()
export class ProductStatsRepository {
  constructor(
    @InjectRepository(ProductStats)
    private readonly repository: Repository<ProductStats>,
  ) {}

  async incrementForOrderOnce(
    eventId: string,
    items: OrderCreatedEventItem[],
  ): Promise<void> {
    await this.repository.query(
      `WITH claimed AS (
         INSERT INTO processed_events ("eventId") VALUES ($1)
         ON CONFLICT ("eventId") DO NOTHING
         RETURNING "eventId"
       )
       INSERT INTO product_stats ("productId", "orderCount", "unitsSold")
       SELECT item."productId", 1, item.quantity
       FROM claimed, unnest($2::int[], $3::int[]) AS item("productId", quantity)
       ORDER BY item."productId"
       ON CONFLICT ("productId") DO UPDATE SET
         "orderCount" = product_stats."orderCount" + EXCLUDED."orderCount",
         "unitsSold" = product_stats."unitsSold" + EXCLUDED."unitsSold",
         "updatedAt" = now()`,
      [
        eventId,
        items.map(({ productId }) => productId),
        items.map(({ quantity }) => quantity),
      ],
    );
  }
}
