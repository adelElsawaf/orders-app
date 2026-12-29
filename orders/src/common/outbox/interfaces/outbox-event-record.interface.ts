import { NewOutboxEvent } from './new-outbox-event.interface';

export interface OutboxEventRecord extends NewOutboxEvent {
  event: string;
  version: number;
}
