import { MetricsOptions, MetricsTime } from 'bullmq';

export const WORKER_METRICS_OPTIONS: MetricsOptions = {
  maxDataPoints: MetricsTime.ONE_WEEK,
};
