import Ajv from 'ajv';
import addFormats from 'ajv-formats';

import { ValidationResult } from './types/validation-result.type';

const ajv = new Ajv();
addFormats(ajv);

export function compileValidator<T>(schema: object) {
  const isValid = ajv.compile<T>(schema);

  return (data: unknown): ValidationResult<T> => {
    if (isValid(data)) return { valid: true, value: data };

    return { valid: false, errors: ajv.errorsText(isValid.errors) };
  };
}
