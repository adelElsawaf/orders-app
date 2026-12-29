import { DecodeStatus } from '../enums/decode-status.enum';
import { Event } from './event.type';

export type DecodeResult<TData> =
  | { status: DecodeStatus.OK; event: Event<TData> }
  | { status: DecodeStatus.IGNORED }
  | { status: DecodeStatus.INVALID; reason: string };
