import { Body, Controller, HttpCode, Post } from '@nestjs/common';

import type { OrderCreatedInput } from './interfaces/order-created-input.interface';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('test/order-created')
  @HttpCode(204)
  testOrderCreated(@Body() order: OrderCreatedInput): Promise<void> {
    return this.notificationsService.notifyOrderCreated(order);
  }
}
