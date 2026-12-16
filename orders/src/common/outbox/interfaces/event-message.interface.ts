import { EventType } from '../enums/event-type.enum';

export interface EventMessage {
  id: string;
  event: EventType;
  data: object;
}
