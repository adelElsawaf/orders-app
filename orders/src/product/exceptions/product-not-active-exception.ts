import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../../common/exceptions/base-exception';

export class ProductNotActiveException extends BaseException {
  constructor(productId: number) {
    super(`Product with ID ${productId} is not active`, HttpStatus.BAD_REQUEST);
  }
}
