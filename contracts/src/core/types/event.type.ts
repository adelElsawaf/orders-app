import { EventEnvelope } from '../interfaces/event-envelope.interface';

export type Event<TData> = Omit<EventEnvelope, 'version' | 'data'> & {
  version: number;
  data: TData;
};
