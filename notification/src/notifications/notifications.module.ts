import { Module } from '@nestjs/common';
import { KafkaOrderConsumer } from './consumers/kafka/kafka-order.consumer';
import { NotificationsService } from './notifications.service';

@Module({
  controllers: [KafkaOrderConsumer],
  providers: [NotificationsService],
})
export class NotificationsModule {}
