import envelopeSchema from '../../schemas/envelope.schema.json';
import { EventEnvelope } from './interfaces/event-envelope.interface';
import { compileValidator } from './validation';

export const DEFAULT_EVENT_VERSION = 1;

export const validateEnvelope = compileValidator<EventEnvelope>(envelopeSchema);

export function versionOf(envelope: EventEnvelope): number {
  return envelope.version ?? DEFAULT_EVENT_VERSION;
}
