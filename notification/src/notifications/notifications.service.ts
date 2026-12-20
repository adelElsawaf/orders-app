import { Injectable } from '@nestjs/common';

import { OrderCreatedV1Payload } from '@orders-app/contracts/orders';

@Injectable()
export class NotificationsService {
  handleOrderCreated(order: OrderCreatedV1Payload): void {
    console.log('Order created:', order);
  }
}
