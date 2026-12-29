import { Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'crypto';
import { DataSource, EntityManager } from 'typeorm';

import { NotificationJob } from './entities/notification-job.entity';
import { CountRow } from './interfaces/count-row.interface';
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

  async findStalePending(
    staleAfterSeconds: number,
    limit: number,
  ): Promise<NotificationJob[]> {
    return this.dataSource.query<NotificationJob[]>(
      `SELECT * FROM notification_jobs
       WHERE status = 'pending' AND "createdAt" < now() - make_interval(secs => $1)
       ORDER BY "createdAt"
       LIMIT $2`,
      [staleAfterSeconds, limit],
    );
  }

  async countStalePending(staleAfterSeconds: number): Promise<number> {
    const rows = await this.dataSource.query<CountRow[]>(
      `SELECT count(*) FROM notification_jobs
       WHERE status = 'pending' AND "createdAt" < now() - make_interval(secs => $1)`,
      [staleAfterSeconds],
    );
    return Number(rows[0].count);
  }

  async markQueued(ids: string[]): Promise<void> {
    await this.dataSource.query(
      `UPDATE notification_jobs SET status = 'queued', "updatedAt" = now()
       WHERE id = ANY($1) AND status = 'pending'`,
      [ids],
    );
  }

  async markFailed(jobId: string): Promise<void> {
    await this.dataSource.query(
      `UPDATE notification_jobs SET status = 'failed', "updatedAt" = now()
       WHERE "jobId" = $1 AND status <> 'sent'`,
      [jobId],
    );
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
