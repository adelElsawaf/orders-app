import { Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import {
  decodeEvent,
  DecodeStatus,
  EventDefinition,
} from '@orders-app/contracts';
import { ORDER_EVENTS } from '@orders-app/contracts/orders';

import { OutboxRepository } from './outbox.repository';
import { OutboxEvent } from './outbox-event.entity';
import { OUTBOX_BATCH_SIZE } from './constants/outbox.constants';
import { NewOutboxEvent } from './interfaces/new-outbox-event.interface';
import { OutboxEventMapper } from './mappers/outbox-event.mapper';
import { KafkaOutboxPublisher } from './publishers/kafka/kafka-outbox.publisher';

@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly outboxRepository: OutboxRepository,
    private readonly outboxPublisher: KafkaOutboxPublisher,
  ) {}

  async addEvent<TData extends object>(
    definition: EventDefinition<TData>,
    event: NewOutboxEvent<TData>,
    manager: EntityManager,
  ): Promise<void> {
    await this.outboxRepository.insert(
      { ...event, event: definition.type, version: definition.version },
      manager,
    );
  }

  async publishPendingEvents(): Promise<void> {
    let fetchedCount: number;

    do {
      fetchedCount = await this.publishNextBatch();
    } while (fetchedCount === OUTBOX_BATCH_SIZE);
  }

  private async publishNextBatch(): Promise<number> {
    return this.dataSource.transaction(async (manager) => {
      const events = await this.outboxRepository.findPendingForUpdate(
        OUTBOX_BATCH_SIZE,
        manager,
      );

      if (events.length === 0) return 0;

      const validEvents = await this.holdBackInvalidEvents(events, manager);

      if (validEvents.length > 0) {
        await this.outboxPublisher.publish(validEvents);
        await this.outboxRepository.markAsPublished(
          validEvents.map((event) => event.id),
          manager,
        );
      }

      return events.length;
    });
  }

  private async holdBackInvalidEvents(
    events: OutboxEvent[],
    manager: EntityManager,
  ): Promise<OutboxEvent[]> {
    const validEvents: OutboxEvent[] = [];

    for (const event of events) {
      const failureReason = this.findFailureReason(event);

      if (!failureReason) {
        validEvents.push(event);
        continue;
      }

      this.logger.error(
        `Holding back outbox event ${event.id} (${event.event} for ${event.entityType} ${event.entityId}): ${failureReason}`,
      );
      await this.outboxRepository.markAsFailed(
        event.id,
        failureReason,
        manager,
      );
    }

    return validEvents;
  }

  private findFailureReason(event: OutboxEvent): string | null {
    const definition = ORDER_EVENTS.find(
      ({ type, version }) => type === event.event && version === event.version,
    );
    if (!definition) {
      return `no contract for ${event.event} version ${event.version}`;
    }

    const result = decodeEvent(OutboxEventMapper.toMessage(event), definition);
    return result.status === DecodeStatus.INVALID ? result.reason : null;
  }
}
