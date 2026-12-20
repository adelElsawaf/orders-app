import { randomUUIDv7 } from 'crypto';
import { Injectable } from '@nestjs/common';
import { EntityManager, In, IsNull } from 'typeorm';

import { OutboxEvent } from './outbox-event.entity';
import { OutboxEventRecord } from './interfaces/outbox-event-record.interface';

@Injectable()
export class OutboxRepository {
  async insert(
    event: OutboxEventRecord,
    manager: EntityManager,
  ): Promise<void> {
    await manager.insert(OutboxEvent, { id: randomUUIDv7(), ...event });
  }

  async findPendingForUpdate(
    limit: number,
    manager: EntityManager,
  ): Promise<OutboxEvent[]> {
    return manager.find(OutboxEvent, {
      where: { publishedAt: IsNull(), failedAt: IsNull() },
      order: { createdAt: 'ASC' },
      take: limit,
      lock: { mode: 'pessimistic_write' },
    });
  }

  async markAsPublished(
    eventIds: string[],
    manager: EntityManager,
  ): Promise<void> {
    await manager.update(
      OutboxEvent,
      { id: In(eventIds) },
      { publishedAt: new Date() },
    );
  }

  async markAsFailed(
    eventId: string,
    failureReason: string,
    manager: EntityManager,
  ): Promise<void> {
    await manager.update(
      OutboxEvent,
      { id: eventId },
      { failedAt: new Date(), failureReason },
    );
  }
}
