import { EventEnvelope } from '@orders-app/contracts';

import { OutboxEvent } from '../outbox-event.entity';

export class OutboxEventMapper {
  static toMessage({ id, event, version, data }: OutboxEvent): EventEnvelope {
    return { id, event, version, data };
  }
}
