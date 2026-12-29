import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

import { EMAILS_QUEUE } from '../../constants/emails-queue.constants';
import { NotificationJob } from '../../entities/notification-job.entity';
import { NotificationChannel } from '../../enums/notification-channel.enum';
import { NotificationJobData } from '../../interfaces/notification-job-data.interface';

@Injectable()
export class NotificationJobsProducer {
  constructor(@InjectQueue(EMAILS_QUEUE) private readonly emailsQueue: Queue) {}

  async enqueue(job: NotificationJob): Promise<void> {
    const data: NotificationJobData = { jobId: job.jobId };
    await this.queueFor(job.channel).add(job.channel, data, {
      jobId: job.jobId,
    });
  }

  private queueFor(channel: NotificationChannel): Queue {
    switch (channel) {
      case NotificationChannel.EMAIL:
        return this.emailsQueue;
    }
  }
}
