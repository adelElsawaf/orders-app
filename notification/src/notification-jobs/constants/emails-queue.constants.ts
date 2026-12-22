import { DefaultJobOptions } from 'bullmq';

export const EMAILS_QUEUE = 'emails';

export const EMAILS_QUEUE_CONCURRENCY = 10;

export const EMAILS_QUEUE_JOB_OPTIONS: DefaultJobOptions = {
  attempts: 5,
  backoff: { type: 'exponential', delay: 2000, jitter: 0.5 },
  removeOnComplete: 1000,
  removeOnFail: false,
};