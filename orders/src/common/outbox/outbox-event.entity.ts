import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
} from 'typeorm';
import { DEFAULT_EVENT_VERSION } from '@orders-app/contracts';
import { OrderEventType } from '@orders-app/contracts/orders';

import { EntityType } from './enums/entity-type.enum';

@Entity('outbox_events')
@Index(['createdAt'], { where: '"publishedAt" IS NULL' })
export class OutboxEvent {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'enum', enum: EntityType })
  entityType: EntityType;

  @Column()
  entityId: number;

  @Column({ type: 'enum', enum: OrderEventType })
  event: string;

  @Column({ type: 'int', default: DEFAULT_EVENT_VERSION })
  version: number;

  @Column({ type: 'jsonb' })
  data: object;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  publishedAt: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  failedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  failureReason: string | null;
}
