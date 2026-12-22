import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Notification } from '../../notifications/entities/notification.entity';
import { NotificationChannel } from '../enums/notification-channel.enum';
import { NotificationJobStatus } from '../enums/notification-job-status.enum';

@Entity('notification_jobs')
@Index(['notificationId', 'channel'], { unique: true })
@Index(['status', 'createdAt'])
export class NotificationJob {
  @PrimaryColumn('uuid')
  id: string;

  @Column('uuid')
  notificationId: string;

  @ManyToOne(() => Notification, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'notificationId' })
  notification: Notification;

  @Column({ type: 'enum', enum: NotificationChannel })
  channel: NotificationChannel;

  @Column('varchar')
  recipient: string;

  @Column({ type: 'varchar', unique: true })
  jobId: string;

  @Column({
    type: 'enum',
    enum: NotificationJobStatus,
    default: NotificationJobStatus.PENDING,
  })
  status: NotificationJobStatus;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
