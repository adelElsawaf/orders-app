import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Metrics, Queue } from 'bullmq';

import { EMAILS_QUEUE } from '../notification-jobs/constants/emails-queue.constants';
import { RECONCILE_QUEUE } from '../notification-jobs/constants/reconcile-queue.constants';
import { NotificationJobsService } from '../notification-jobs/notification-jobs.service';
import { LAST_HOUR_MINUTES } from './constants/metrics.constants';
import { QueueState } from './enums/queue-state.enum';
import { NotificationMetrics } from './interfaces/notification-metrics.interface';
import { QueueMetrics } from './interfaces/queue-metrics.interface';

@Injectable()
export class MetricsService {
  private readonly queues: Queue[];

  constructor(
    @InjectQueue(EMAILS_QUEUE) emailsQueue: Queue,
    @InjectQueue(RECONCILE_QUEUE) reconcileQueue: Queue,
    private readonly jobsService: NotificationJobsService,
  ) {
    this.queues = [emailsQueue, reconcileQueue];
  }

  async get(): Promise<NotificationMetrics> {
    const [queues, stalePendingJobs] = await Promise.all([
      this.forAllQueues(),
      this.jobsService.countStalePending(),
    ]);

    return { queues, stalePendingJobs };
  }

  private async forAllQueues(): Promise<Record<string, QueueMetrics>> {
    const entries = await Promise.all(
      this.queues.map(
        async (queue) => [queue.name, await this.forQueue(queue)] as const,
      ),
    );
    return Object.fromEntries(entries);
  }

  private async forQueue(queue: Queue): Promise<QueueMetrics> {
    const [counts, [oldest], completed, failed] = await Promise.all([
      queue.getJobCounts(...Object.values(QueueState)),
      queue.getJobs(QueueState.WAITING, 0, 0, true),
      queue.getMetrics('completed', 0, LAST_HOUR_MINUTES - 1),
      queue.getMetrics('failed', 0, LAST_HOUR_MINUTES - 1),
    ]);

    return {
      counts: counts as Record<QueueState, number>,
      oldestWaitingSeconds: oldest ? (Date.now() - oldest.timestamp) / 1000 : 0,
      lastHour: {
        completed: this.lastHour(completed),
        failed: this.lastHour(failed),
      },
      total: { completed: completed.meta.count, failed: failed.meta.count },
    };
  }

  private lastHour({ data, meta }: Metrics): number {
    const recorded = data.reduce((total, value) => total + value, 0);
    return recorded + meta.count - meta.prevCount;
  }
}
