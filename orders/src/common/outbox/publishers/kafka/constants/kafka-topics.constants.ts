import { EntityType } from '../../../enums/entity-type.enum';

export const KAFKA_TOPICS: Record<EntityType, string> = {
  [EntityType.ORDER]: 'orders',
};
