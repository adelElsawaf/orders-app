import { applyDecorators } from '@nestjs/common';
import { IsInt, Max, Min } from 'class-validator';

const MAX_POSTGRES_INTEGER = 2147483647;

export const IsId = () =>
  applyDecorators(IsInt(), Min(1), Max(MAX_POSTGRES_INTEGER));
