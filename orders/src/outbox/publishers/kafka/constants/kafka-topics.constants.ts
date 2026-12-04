import { AggregateType } from '../../../enums/aggregate-type.enum';

export const KAFKA_TOPICS: Record<AggregateType, string> = {
  [AggregateType.ORDER]: 'orders',
};
