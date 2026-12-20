import { OrderReceipt } from '../email/templates/orders/interfaces/order-receipt.interface';

export interface SendOrderReceiptRequest {
  to: string;
  receipt: OrderReceipt;
}
