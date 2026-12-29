import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { NotificationJobsModule } from '../notification-jobs/notification-jobs.module';
import { KafkaOrderConsumer } from './consumers/kafka/kafka-order.consumer';
import { Notification } from './entities/notification.entity';
import { NotificationsController } from './notifications.controller';
import { NotificationsRepository } from './notifications.repository';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [NotificationJobsModule, TypeOrmModule.forFeature([Notification])],
  controllers: [KafkaOrderConsumer, NotificationsController],
  providers: [NotificationsService, NotificationsRepository],
})
export class NotificationsModule {}
