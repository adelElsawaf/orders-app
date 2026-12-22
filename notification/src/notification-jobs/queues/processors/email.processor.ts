import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

import {
  EMAILS_QUEUE,
  EMAILS_QUEUE_CONCURRENCY,
} from '../../constants/emails-queue.constants';
import { NotificationJobData } from '../../interfaces/notification-job-data.interface';
import { NotificationJobsService } from '../../notification-jobs.service';

@Processor(EMAILS_QUEUE, { concurrency: EMAILS_QUEUE_CONCURRENCY })
export class EmailProcessor extends WorkerHost {
  constructor(private readonly jobsService: NotificationJobsService) {
    super();
  }

  process(job: Job<NotificationJobData>): Promise<void> {
    return this.jobsService.deliver(job.data.jobId);
  }
}
