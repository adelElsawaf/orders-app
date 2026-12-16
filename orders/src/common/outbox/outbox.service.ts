import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

import { OutboxRepository } from './outbox.repository';
import { OUTBOX_BATCH_SIZE } from './constants/outbox.constants';
import { NewOutboxEvent } from './interfaces/new-outbox-event.interface';
import { KafkaOutboxPublisher } from './publishers/kafka/kafka-outbox.publisher';

@Injectable()
export class OutboxService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly outboxRepository: OutboxRepository,
    private readonly outboxPublisher: KafkaOutboxPublisher,
  ) {}

  async addEvent(event: NewOutboxEvent, manager: EntityManager): Promise<void> {
    await this.outboxRepository.insert(event, manager);
  }

  async publishPendingEvents(): Promise<void> {
    let publishedCount: number;

    do {
      publishedCount = await this.publishNextBatch();
    } while (publishedCount === OUTBOX_BATCH_SIZE);
  }

  private async publishNextBatch(): Promise<number> {
    return this.dataSource.transaction(async (manager) => {
      const events = await this.outboxRepository.findPendingForUpdate(
        OUTBOX_BATCH_SIZE,
        manager,
      );

      if (events.length === 0) return 0;

      await this.outboxPublisher.publish(events);
      await this.outboxRepository.markAsPublished(
        events.map((event) => event.id),
        manager,
      );

      return events.length;
    });
  }
}
