import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../../common/exceptions/base-exception';

export class UserNotFoundException extends BaseException {
  constructor(userId: number) {
    super(`User with ID ${userId} not found`, HttpStatus.NOT_FOUND);
  }
}
