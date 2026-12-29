import { ValidationResult } from '../types/validation-result.type';

export interface EventDefinition<TData> {
  type: string;
  version: number;
  validatePayload: (data: unknown) => ValidationResult<TData>;
}
