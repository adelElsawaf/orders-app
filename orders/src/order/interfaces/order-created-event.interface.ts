export interface OrderCreatedEventItem {
  productId: number;
  quantity: number;
  unitPrice: string;
}

export interface OrderCreatedEvent {
  orderId: number;
  userId: number;
  totalAmount: string;
  items: OrderCreatedEventItem[];
}
