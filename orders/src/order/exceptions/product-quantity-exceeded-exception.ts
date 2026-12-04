import { HttpStatus } from '@nestjs/common';
import { BaseException } from '../../common/exceptions/base-exception';

export class ProductQuantityExceededException extends BaseException {
  constructor(productId: number, maxQuantity: number) {
    super(
      `Quantity of product with ID ${productId} must not exceed ${maxQuantity}`,
      HttpStatus.BAD_REQUEST,
    );
  }
}
