import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { OutboxService } from './outbox.service';

@Injectable()
export class OutboxJob {
  constructor(private readonly outboxService: OutboxService) {}

  @Cron(CronExpression.EVERY_SECOND, { waitForCompletion: true })
  async publishPendingEvents(): Promise<void> {
    await this.outboxService.publishPendingEvents();
  }
}
