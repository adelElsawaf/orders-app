import { QueueMetrics } from './queue-metrics.interface';

export interface NotificationMetrics {
  queues: Record<string, QueueMetrics>;
  stalePendingJobs: number;
}
