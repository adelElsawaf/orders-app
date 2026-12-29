import { ORDERS_TOPIC } from '@orders-app/contracts/orders';

import { EntityType } from '../../../enums/entity-type.enum';

export const KAFKA_TOPICS: Record<EntityType, string> = {
  [EntityType.ORDER]: ORDERS_TOPIC,
};
