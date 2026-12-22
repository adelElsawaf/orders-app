import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { NotificationJobsService } from '../notification-jobs/notification-jobs.service';
import { NOTIFICATION_CHANNELS } from './constants/notification-channels.constants';
import { NotificationType } from './enums/notification-type.enum';
import { OrderCreatedInput } from './interfaces/order-created-input.interface';
import { NotificationsRepository } from './notifications.repository';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly notificationsRepository: NotificationsRepository,
    private readonly jobsService: NotificationJobsService,
  ) {}

  async notifyOrderCreated(order: OrderCreatedInput): Promise<void> {
    const { eventId, userId, orderId, totalAmount, items } = order;
    const type = NotificationType.ORDER_RECEIPT;

    const jobs = await this.dataSource.transaction(async (manager) => {
      const notificationId = await this.notificationsRepository.insertIfNew(
        { eventId, type, payload: { orderId, totalAmount, items } },
        manager,
      );
      if (!notificationId) {
        return [];
      }

      return this.jobsService.createPending(
        manager,
        NOTIFICATION_CHANNELS[type].map((channel) => ({
          notificationId,
          channel,
          recipient: `user-${userId}@example.com`,
        })),
      );
    });

    await this.jobsService.enqueueAll(jobs);
  }
}
