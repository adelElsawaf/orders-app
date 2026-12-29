import { DefaultJobOptions } from 'bullmq';

export const RECONCILE_QUEUE = 'reconcile';

export const RECONCILE_SCHEDULER_ID = 'requeue-stale-pending';

export const RECONCILE_EVERY_MS = 60_000;

export const RECONCILE_STALE_AFTER_SECONDS = 60;

export const RECONCILE_BATCH_SIZE = 1000;

export const RECONCILE_QUEUE_JOB_OPTIONS: DefaultJobOptions = {
  removeOnComplete: 100,
  removeOnFail: 100,
};
