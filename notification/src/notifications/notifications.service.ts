import { Injectable } from '@nestjs/common';

import { OrderCreatedEvent } from './interfaces/order-created-event.interface';

@Injectable()
export class NotificationsService {
  handleOrderCreated(order: OrderCreatedEvent): void {
    console.log('Order created:', order);
  }
}
