import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
} from 'typeorm';

import { AggregateType } from './enums/aggregate-type.enum';

@Entity('outbox_events')
@Index(['createdAt'], { where: '"publishedAt" IS NULL' })
export class OutboxEvent {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'enum', enum: AggregateType })
  aggregateType: AggregateType;

  @Column()
  aggregateId: number;

  @Column()
  event: string;

  @Column({ type: 'jsonb' })
  data: object;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  publishedAt: Date | null;
}
