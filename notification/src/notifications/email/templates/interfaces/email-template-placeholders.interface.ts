import { EmailTemplate } from '../enums/email-template.enum';
import { OrderReceipt } from '../orders/interfaces/order-receipt.interface';

export interface EmailTemplatePlaceholders {
  [EmailTemplate.ORDER_RECEIPT]: OrderReceipt;
}
