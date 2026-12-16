import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
} from 'typeorm';

import { EntityType } from './enums/entity-type.enum';
import { EventType } from './enums/event-type.enum';

@Entity('outbox_events')
@Index(['createdAt'], { where: '"publishedAt" IS NULL' })
export class OutboxEvent {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'enum', enum: EntityType })
  entityType: EntityType;

  @Column()
  entityId: number;

  @Column({ type: 'enum', enum: EventType })
  event: EventType;

  @Column({ type: 'jsonb' })
  data: object;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  publishedAt: Date | null;
}
