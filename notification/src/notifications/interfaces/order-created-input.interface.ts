import { OrderReceiptItem } from '../../notification-jobs/email-templates/orders/interfaces/order-receipt-item.interface';

export interface OrderCreatedInput {
  eventId: string;
  userId: number;
  orderId: number;
  totalAmount: string;
  items: OrderReceiptItem[];
}
