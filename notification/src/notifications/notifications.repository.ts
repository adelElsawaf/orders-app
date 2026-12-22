import { Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'crypto';
import { EntityManager } from 'typeorm';

import { NewNotification } from './interfaces/new-notification.interface';

@Injectable()
export class NotificationsRepository {
  async insertIfNew(
    notification: NewNotification,
    manager: EntityManager,
  ): Promise<string | null> {
    const rows = await manager.query<{ id: string }[]>(
      `INSERT INTO notifications (id, "eventId", type, payload)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT ("eventId", type) DO NOTHING
       RETURNING id`,
      [
        randomUUIDv7(),
        notification.eventId,
        notification.type,
        JSON.stringify(notification.payload),
      ],
    );
    return rows[0]?.id ?? null;
  }
}
