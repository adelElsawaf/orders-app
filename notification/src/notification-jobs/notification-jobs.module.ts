import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  EMAILS_QUEUE,
  EMAILS_QUEUE_JOB_OPTIONS,
} from './constants/emails-queue.constants';
import {
  RECONCILE_QUEUE,
  RECONCILE_QUEUE_JOB_OPTIONS,
} from './constants/reconcile-queue.constants';
import { EmailModule } from '../common/email/email.module';
import { NotificationJob } from './entities/notification-job.entity';
import { NotificationJobsRepository } from './notification-jobs.repository';
import { NotificationJobsService } from './notification-jobs.service';
import { NotificationJobsProducer } from './queues/producers/notification-jobs.producer';
import { EmailProcessor } from './queues/processors/email.processor';
import { ReconcileProcessor } from './queues/processors/reconcile.processor';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotificationJob]),
    BullModule.registerQueue({
      name: EMAILS_QUEUE,
      defaultJobOptions: EMAILS_QUEUE_JOB_OPTIONS,
    }),
    BullModule.registerQueue({
      name: RECONCILE_QUEUE,
      defaultJobOptions: RECONCILE_QUEUE_JOB_OPTIONS,
    }),
    BullBoardModule.forFeature(
      { name: EMAILS_QUEUE, adapter: BullMQAdapter },
      { name: RECONCILE_QUEUE, adapter: BullMQAdapter },
    ),
    EmailModule,
  ],
  providers: [
    NotificationJobsService,
    NotificationJobsRepository,
    NotificationJobsProducer,
    EmailProcessor,
    ReconcileProcessor,
  ],
  exports: [NotificationJobsService, BullModule],
})
export class NotificationJobsModule {}
