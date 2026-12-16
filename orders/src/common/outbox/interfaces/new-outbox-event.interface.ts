import { EntityType } from '../enums/entity-type.enum';
import { EventType } from '../enums/event-type.enum';

export interface NewOutboxEvent {
  entityType: EntityType;
  entityId: number;
  event: EventType;
  data: object;
}
