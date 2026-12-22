import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
} from 'typeorm';

import { NotificationType } from '../enums/notification-type.enum';

@Entity('notifications')
@Index(['eventId', 'type'], { unique: true })
export class Notification {
  @PrimaryColumn('uuid')
  id: string;

  @Column('uuid')
  eventId: string;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column('jsonb')
  payload: object;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
}
