import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';

import { KAFKA_CLIENT } from '../../../common/kafka/kafka.constants';
import { OrderEvent } from '../../enums/order-event.enum';
import { OrderCreatedEvent } from '../../interfaces/order-created-event.interface';
import { OrderEventMessage } from '../../interfaces/order-event-message.interface';
import { ORDERS_TOPIC } from './constants/order-topics.constants';

@Injectable()
export class KafkaOrderPublisher {
  private readonly logger = new Logger(KafkaOrderPublisher.name);

  constructor(
    @Inject(KAFKA_CLIENT)
    private readonly kafkaClient: ClientKafka,
  ) {}

  publishOrderCreated(event: OrderCreatedEvent): void {
    const message: OrderEventMessage = {
      event: OrderEvent.CREATED,
      data: event,
    };

    this.kafkaClient
      .emit(ORDERS_TOPIC, {
        key: String(event.orderId),
        value: message,
      })
      .subscribe({
        error: (error: Error) =>
          this.logger.error(
            `Failed to publish ${OrderEvent.CREATED} for order ${event.orderId}`,
            error.stack,
          ),
      });
  }
}
