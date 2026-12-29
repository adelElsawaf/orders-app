import { EntityType } from '../enums/entity-type.enum';

export interface NewOutboxEvent<TData extends object = object> {
  entityType: EntityType;
  entityId: number;
  data: TData;
}
