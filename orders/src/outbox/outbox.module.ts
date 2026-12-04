import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OutboxEvent } from './outbox-event.entity';
import { OutboxJob } from './outbox.job';
import { OutboxRepository } from './outbox.repository';
import { OutboxService } from './outbox.service';
import { KafkaOutboxPublisher } from './publishers/kafka/kafka-outbox.publisher';

@Module({
  imports: [TypeOrmModule.forFeature([OutboxEvent])],
  providers: [OutboxService, OutboxRepository, OutboxJob, KafkaOutboxPublisher],
  exports: [OutboxService],
})
export class OutboxModule {}
