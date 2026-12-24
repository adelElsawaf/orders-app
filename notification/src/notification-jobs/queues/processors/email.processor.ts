import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import {
  EMAILS_QUEUE,
  EMAILS_QUEUE_CONCURRENCY,
} from '../../constants/emails-queue.constants';
import { NotificationJobData } from '../../interfaces/notification-job-data.interface';
import { NotificationJobsService } from '../../notification-jobs.service';

@Processor(EMAILS_QUEUE, { concurrency: EMAILS_QUEUE_CONCURRENCY })
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  constructor(private readonly jobsService: NotificationJobsService) {
    super();
  }

  process(job: Job<NotificationJobData>): Promise<void> {
    return this.jobsService.deliver(job.data.jobId);
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<NotificationJobData> | undefined): Promise<void> {
    if (!job || job.attemptsMade < (job.opts.attempts ?? 1)) {
      return;
    }

    try {
      await this.jobsService.markFailed(job.data.jobId);
    } catch (error) {
      this.logger.error(
        `Could not mark job ${job.data.jobId} as failed`,
        error,
      );
    }
  }
}
