import { OrderCreatedV1 } from './events/v1/order-created.event';

export * from './enums/order-event-type.enum';
export * from './interfaces/v1/order-created-item.interface';
export * from './interfaces/v1/order-created-payload.interface';
export * from './events/v1/order-created.event';

export const ORDERS_TOPIC = 'orders';

export const ORDER_EVENTS = [OrderCreatedV1];
