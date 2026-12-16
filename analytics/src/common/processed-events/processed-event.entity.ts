import { CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('processed_events')
export class ProcessedEvent {
  @PrimaryColumn('uuid')
  eventId: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  processedAt: Date;
}
