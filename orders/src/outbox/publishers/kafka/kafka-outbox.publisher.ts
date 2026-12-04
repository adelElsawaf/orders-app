import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';

import { KAFKA_CLIENT } from '../../../common/kafka/kafka.constants';
import { EventMessage } from '../../interfaces/event-message.interface';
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
        topic: KAFKA_TOPICS[event.aggregateType],
        messages: [
          {
            key: String(event.aggregateId),
            value: JSON.stringify(this.toMessage(event)),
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

  private toMessage({ id, event, data }: OutboxEvent): EventMessage {
    return { id, event, data };
  }
}
