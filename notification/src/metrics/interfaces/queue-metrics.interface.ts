import { QueueState } from '../enums/queue-state.enum';
import { QueueThroughput } from './queue-throughput.interface';

export interface QueueMetrics {
  counts: Record<QueueState, number>;
  oldestWaitingSeconds: number;
  lastHour: QueueThroughput;
  total: QueueThroughput;
}
