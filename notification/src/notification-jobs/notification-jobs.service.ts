import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';

import {
  RECONCILE_BATCH_SIZE,
  RECONCILE_STALE_AFTER_SECONDS,
} from './constants/reconcile-queue.constants';
import { NotificationType } from '../notifications/enums/notification-type.enum';
import { EmailSender } from '../common/email/email-sender';
import { EmailTemplate } from './email-templates/enums/email-template.enum';
import { OrderReceipt } from './email-templates/orders/interfaces/order-receipt.interface';
import { renderEmailTemplate } from './email-templates/render-email-template';
import { NotificationJob } from './entities/notification-job.entity';
import { NotificationChannel } from './enums/notification-channel.enum';
import { NotificationJobStatus } from './enums/notification-job-status.enum';
import { CreatePendingJobInput } from './interfaces/create-pending-job-input.interface';
import { NotificationJobsRepository } from './notification-jobs.repository';
import { NotificationJobsProducer } from './queues/producers/notification-jobs.producer';

@Injectable()
export class NotificationJobsService {
  constructor(
    private readonly jobsRepository: NotificationJobsRepository,
    private readonly producer: NotificationJobsProducer,
    private readonly emailSender: EmailSender,
  ) {}

  async createPending(
    manager: EntityManager,
    inputs: CreatePendingJobInput[],
  ): Promise<NotificationJob[]> {
    const jobs: NotificationJob[] = [];
    for (const input of inputs) {
      jobs.push(await this.jobsRepository.insertPending(input, manager));
    }
    return jobs;
  }

  async enqueueAll(jobs: NotificationJob[]): Promise<void> {
    if (jobs.length === 0) {
      return;
    }

    for (const job of jobs) {
      await this.producer.enqueue(job);
    }
    await this.jobsRepository.markQueued(jobs.map((job) => job.id));
  }

  async requeueStale(): Promise<void> {
    const jobs = await this.jobsRepository.findStalePending(
      RECONCILE_STALE_AFTER_SECONDS,
      RECONCILE_BATCH_SIZE,
    );
    await this.enqueueAll(jobs);
  }

  countStalePending(): Promise<number> {
    return this.jobsRepository.countStalePending(RECONCILE_STALE_AFTER_SECONDS);
  }

  async markFailed(jobId: string): Promise<void> {
    await this.jobsRepository.markFailed(jobId);
  }

  async deliver(jobId: string): Promise<void> {
    const job = await this.jobsRepository.findByJobId(jobId);
    if (!job || job.status === NotificationJobStatus.SENT) {
      return;
    }

    switch (job.channel) {
      case NotificationChannel.EMAIL:
        await this.sendEmail(job);
        break;
    }

    await this.jobsRepository.markSent(jobId);
  }

  private async sendEmail(job: NotificationJob): Promise<void> {
    const { notification } = job;

    switch (notification.type) {
      case NotificationType.ORDER_RECEIPT: {
        const receipt = notification.payload as OrderReceipt;
        await this.emailSender.send({
          to: job.recipient,
          subject: `Your receipt for order #${receipt.orderId}`,
          html: renderEmailTemplate(EmailTemplate.ORDER_RECEIPT, receipt),
        });
        break;
      }
    }
  }
}
