import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';

import { KAFKA_CLIENT } from '../../../kafka/kafka.constants';
import { OutboxEventMapper } from '../../mappers/outbox-event.mapper';
import { OutboxEvent } from '../../outbox-event.entity';
import { KAFKA_TOPICS } from './constants/kafka-topics.constants';

@Injectable()
export class KafkaOutboxPublisher {
  constructor(
    @Inject(KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
  ) {}

  async publish(events: OutboxEvent[]): Promise<void> {
    await this.ensureConnected();

    await this.kafkaClient.producer.sendBatch({
      topicMessages: events.map((event) => ({
        topic: KAFKA_TOPICS[event.entityType],
        messages: [
          {
            key: String(event.entityId),
            value: JSON.stringify(OutboxEventMapper.toMessage(event)),
          },
        ],
      })),
    });
  }

  private async ensureConnected(): Promise<void> {
    try {
      await this.kafkaClient.connect();
    } catch (error) {
      await this.kafkaClient.close();
      throw error;
    }
  }
}
