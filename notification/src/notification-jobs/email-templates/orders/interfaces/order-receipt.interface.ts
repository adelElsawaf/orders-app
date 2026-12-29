import { OrderReceiptItem } from './order-receipt-item.interface';

export interface OrderReceipt {
  orderId: number;
  totalAmount: string;
  items: OrderReceiptItem[];
}
