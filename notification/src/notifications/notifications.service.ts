import { Injectable } from '@nestjs/common';

import { EmailSender } from './email/email-sender';
import { EmailTemplate } from './email/templates/enums/email-template.enum';
import { OrderReceipt } from './email/templates/orders/interfaces/order-receipt.interface';

@Injectable()
export class NotificationsService {
  constructor(private readonly emailSender: EmailSender) {}

  async sendOrderReceipt(to: string, receipt: OrderReceipt): Promise<void> {
    await this.emailSender.send({
      to,
      subject: `Your receipt for order #${receipt.orderId}`,
      template: EmailTemplate.ORDER_RECEIPT,
      placeholders: receipt,
    });
  }
}
