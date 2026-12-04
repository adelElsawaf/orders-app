import { AggregateType } from '../enums/aggregate-type.enum';

export interface NewOutboxEvent {
  aggregateType: AggregateType;
  aggregateId: number;
  event: string;
  data: object;
}
