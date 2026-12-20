import { Module } from '@nestjs/common';
import { KafkaOrderConsumer } from './consumers/kafka/kafka-order.consumer';
import { EmailModule } from './email/email.module';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [EmailModule],
  controllers: [KafkaOrderConsumer, NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
