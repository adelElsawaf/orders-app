import { Body, Controller, HttpCode, Post } from '@nestjs/common';

import type { SendOrderReceiptRequest } from './interfaces/send-order-receipt-request.interface';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('test/order-receipt')
  @HttpCode(204)
  sendTestOrderReceipt(@Body() body: SendOrderReceiptRequest): Promise<void> {
    return this.notificationsService.sendOrderReceipt(body.to, body.receipt);
  }
}
