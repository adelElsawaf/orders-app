import { validateEnvelope, versionOf } from './envelope';
import { DecodeStatus } from './enums/decode-status.enum';
import { EventDefinitionInput } from './interfaces/event-definition-input.interface';
import { EventDefinition } from './interfaces/event-definition.interface';
import { EventEnvelope } from './interfaces/event-envelope.interface';
import { DecodeResult } from './types/decode-result.type';
import { compileValidator } from './validation';

export function defineEvent<TData>({
  type,
  version,
  schema,
}: EventDefinitionInput): EventDefinition<TData> {
  const validatePayload = compileValidator<TData>(schema);

  return { type, version, validatePayload };
}

export function decodeEvent<TData>(
  message: unknown,
  definition: EventDefinition<TData>,
): DecodeResult<TData> {
  const envelope = validateEnvelope(message);
  if (!envelope.valid) {
    return {
      status: DecodeStatus.INVALID,
      reason: `invalid envelope: ${envelope.errors}`,
    };
  }

  const received = envelope.value;
  if (!isSameType(received, definition)) {
    return { status: DecodeStatus.IGNORED };
  }

  if (!isSameVersion(received, definition)) {
    const reason = `${received.event} ${received.id} has unsupported version ${versionOf(received)}`;
    return { status: DecodeStatus.INVALID, reason };
  }

  const payload = definition.validatePayload(received.data);
  if (!payload.valid) {
    const reason = `${received.event} ${received.id}: ${payload.errors}`;
    return { status: DecodeStatus.INVALID, reason };
  }

  return {
    status: DecodeStatus.OK,
    event: { ...received, version: definition.version, data: payload.value },
  };
}

function isSameType<TData>(
  received: EventEnvelope,
  definition: EventDefinition<TData>,
): boolean {
  return received.event === definition.type;
}

function isSameVersion<TData>(
  received: EventEnvelope,
  definition: EventDefinition<TData>,
): boolean {
  return versionOf(received) === definition.version;
}
