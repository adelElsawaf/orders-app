import orderCreatedV1Schema from '../../../../schemas/orders/v1/order-created.schema.json';
import { defineEvent } from '../../../core/event';
import { OrderEventType } from '../../enums/order-event-type.enum';
import { OrderCreatedV1Payload } from '../../interfaces/v1/order-created-payload.interface';

export const OrderCreatedV1 = defineEvent<OrderCreatedV1Payload>({
  type: OrderEventType.ORDER_CREATED,
  version: 1,
  schema: orderCreatedV1Schema,
});
