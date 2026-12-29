import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';

import { WORKER_METRICS_OPTIONS } from '../../constants/worker-metrics.constants';
import {
  RECONCILE_EVERY_MS,
  RECONCILE_QUEUE,
  RECONCILE_SCHEDULER_ID,
} from '../../constants/reconcile-queue.constants';
import { NotificationJobsService } from '../../notification-jobs.service';

@Processor(RECONCILE_QUEUE, { metrics: WORKER_METRICS_OPTIONS })
export class ReconcileProcessor
  extends WorkerHost
  implements OnApplicationBootstrap
{
  constructor(
    @InjectQueue(RECONCILE_QUEUE) private readonly reconcileQueue: Queue,
    private readonly jobsService: NotificationJobsService,
  ) {
    super();
  }

  async onApplicationBootstrap(): Promise<void> {
    await this.reconcileQueue.upsertJobScheduler(RECONCILE_SCHEDULER_ID, {
      every: RECONCILE_EVERY_MS,
    });
  }

  process(): Promise<void> {
    return this.jobsService.requeueStale();
  }
}
