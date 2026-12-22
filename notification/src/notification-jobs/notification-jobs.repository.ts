import { Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'crypto';
import { DataSource, EntityManager } from 'typeorm';

import { NotificationJob } from './entities/notification-job.entity';
import { CreatePendingJobInput } from './interfaces/create-pending-job-input.interface';

@Injectable()
export class NotificationJobsRepository {
  constructor(private readonly dataSource: DataSource) {}

  async insertPending(
    { notificationId, channel, recipient }: CreatePendingJobInput,
    manager: EntityManager,
  ): Promise<NotificationJob> {
    const id = randomUUIDv7();

    const rows = await manager.query<NotificationJob[]>(
      `INSERT INTO notification_jobs (id, "notificationId", channel, recipient, "jobId")
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, notificationId, channel, recipient, `${channel}-${id}`],
    );
    return rows[0];
  }

  async findByJobId(
    jobId: string,
    manager: EntityManager = this.dataSource.manager,
  ): Promise<NotificationJob | null> {
    return manager.findOne(NotificationJob, {
      where: { jobId },
      relations: { notification: true },
    });
  }

  async markSent(
    jobId: string,
    manager: EntityManager = this.dataSource.manager,
  ): Promise<void> {
    await manager.query(
      `UPDATE notification_jobs SET status = 'sent', "updatedAt" = now() WHERE "jobId" = $1`,
      [jobId],
    );
  }
}
