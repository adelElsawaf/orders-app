import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProcessedEvent } from '../common/processed-events/processed-event.entity';
import { ProductStats } from './product-stats.entity';
import { ProductStatsService } from './product-stats.service';
import { ProductStatsRepository } from './product-stats.repository';
import { KafkaOrderConsumer } from './consumers/kafka/kafka-order.consumer';

@Module({
  imports: [TypeOrmModule.forFeature([ProductStats, ProcessedEvent])],
  controllers: [KafkaOrderConsumer],
  providers: [ProductStatsService, ProductStatsRepository],
})
export class ProductStatsModule {}
