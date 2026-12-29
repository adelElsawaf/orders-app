# @orders-app/contracts

The contract for every event the services exchange through Kafka.

The JSON Schemas in [`schemas/`](schemas) are the single source of truth: the validators are compiled from them. Each field is documented in its schema's `description`. Each schema has a TypeScript interface with the same fields; keep the two in sync by hand. Orders validates every event against them before publishing it, and notification and analytics validate every event when they receive it.

## Structure

```
schemas/
  envelope.schema.json             shared by every event
  orders/                          one folder per producing domain
    v1/                            one folder per version
      order-created.schema.json
src/
  core/                            generic, never changes when an event is added
    enums/                         DecodeStatus
    interfaces/                    EventEnvelope, EventDefinition, EventDefinitionInput
    types/                         Event, DecodeResult, ValidationResult
    event.ts                       defineEvent() and decodeEvent()
    envelope.ts                    the envelope validator and versionOf()
    validation.ts                  ajv setup
  orders/                          @orders-app/contracts/orders
    enums/order-event-type.enum.ts OrderEventType, the event names
    interfaces/v1/                 one file per payload type
    events/v1/order-created.event.ts  OrderCreatedV1
    index.ts                       ORDERS_TOPIC and ORDER_EVENTS
```

- **The core** is imported from `@orders-app/contracts`.
- **Each domain** is imported from its own path, for example `@orders-app/contracts/orders`. A future payment service adds `src/payments/`, imported as `@orders-app/contracts/payments`, without touching the orders files.
- **Each event type and version is declared once** with `defineEvent`, which compiles its schema into a validator.

## Kafka

| | |
|---|---|
| Topic | `orders` (`ORDERS_TOPIC`) |
| Message key | the order id, as a string |
| Message value | a JSON [event envelope](#event-envelope) |
| Ordering | guaranteed only between events with the same key, so per order. Events of different orders have no order. |
| Delivery | at least once. The same event can arrive more than once, so consumers must dedupe on `id`. |
| Producer | orders, through its transactional outbox |
| Consumer groups | `notification`, `analytics` |

## Event envelope

Every message is an envelope, described field by field in [`envelope.schema.json`](schemas/envelope.schema.json):

```json
{
  "id": "01a26109-4959-7021-9799-af5ffe733d8d",
  "event": "order_created",
  "version": 1,
  "data": {}
}
```

## Events

### `order_created`, version 1

Published once for every created order, in the same database transaction as the order ([`orders/v1/order-created.schema.json`](schemas/orders/v1/order-created.schema.json)), defined as `OrderCreatedV1` in [`src/orders/events/v1/order-created.event.ts`](src/orders/events/v1/order-created.event.ts).

```json
{
  "orderId": 42,
  "userId": 7,
  "totalAmount": "149.90",
  "items": [
    { "productId": 3, "quantity": 2, "unitPrice": "50.00" },
    { "productId": 9, "quantity": 1, "unitPrice": "49.90" }
  ]
}
```

## Rules for changing the contract

1. **Adding an optional field is safe.** Add it to the schema and publish it. Consumers must ignore fields they don't know, and the schemas allow extra fields, so this never breaks a consumer.
2. **Anything else is a breaking change and needs a new version.** That means removing or renaming a field, changing its type or meaning, making an optional field required, or narrowing what values are allowed. To make one:
   - add a `v<N>/` folder next to `v1/` in `schemas/<domain>/`, `interfaces/` and `events/`, with the new schema, payload interfaces and definition (for example `OrderCreatedV2`);
   - add it to the domain's events list (for example `ORDER_EVENTS`);
   - consumers decode with the version they support, and move to the new definition when they're ready;
   - publish both versions until every consumer handles the new one, then stop publishing the old one.
3. **Never edit a published version's schema** in a way that rejects events that were valid before. Kafka keeps old events, and a replay must still validate.
4. **Never reuse an event name** for a different meaning.

## Using it

**Producer.** Pass the definition to the outbox, so the compiler checks the payload type and the event name and version come from the definition:

```ts
await this.outboxService.addEvent(
  OrderCreatedV1,
  { entityType: EntityType.ORDER, entityId: order.id, data: payload },
  manager,
);
```

Before publishing, the outbox finds the row's definition in `ORDER_EVENTS` by event and version, and validates the message with `decodeEvent`.

**Consumer.** Pass the definition the consumer handles; other event types are ignored:

```ts
const result = decodeEvent(message, OrderCreatedV1);

switch (result.status) {
  case DecodeStatus.OK:
    return this.service.handleOrderCreated(result.event.id, result.event.data);
  case DecodeStatus.IGNORED:
    return;
  case DecodeStatus.INVALID:
    this.logger.warn(`Skipping event: ${result.reason}`);
    return;
}
```

| Status | When |
|---|---|
| `OK` | a valid event of that definition. `result.event.data` has the definition's payload type, and `version` is filled in (1 for old events without one). |
| `IGNORED` | a valid envelope of another event type |
| `INVALID` | a malformed envelope, another version of this event, or a payload that fails its schema. `reason` says which. |

## What happens to invalid events

- **Orders, the producer.** The outbox validates each event right before publishing it. An invalid event is not published and does not block the rest of the batch. Its row in `outbox_events` gets `failedAt` and a `failureReason`, and an error is logged. The customer's order is not affected. To republish after fixing the bug, repair the row's `data` if needed, then clear `"failedAt"` and `"failureReason"`; the outbox picks it up within a second.
- **Consumers.** An `INVALID` result is logged and skipped, so it can't block its partition. An `IGNORED` result is dropped silently.

Once an order can have more than one event type, holding back one of its events while later ones are published would deliver them out of order. When that happens, the outbox must also hold back later events of the same entity.

## Working with this package

- **Install and build** with `npm install` in this folder. It compiles to `dist/`.
- **The services link it** with `"@orders-app/contracts": "file:../contracts"`, so they always use the local copy.
- **After changing anything here,** run `npm run build`, then rebuild the services that use it.

### Adding a new event

1. Add `schemas/<domain>/v1/<event>.schema.json`.
2. In `src/<domain>/`, add the name to the domain's event type enum, write each payload interface in its own file under `interfaces/v1/`, declare the event with `defineEvent` in `events/v1/<event>.event.ts`, and add it to the domain's events list in `index.ts`.
3. In the producer, publish it with `outboxService.addEvent(<Definition>, ...)`.
4. In each consumer that needs it, decode it with `decodeEvent(message, <Definition>)`.

### Adding a new domain (for example payments)

1. Add `schemas/payments/` and `src/payments/`, with the event definitions and an `index.ts` exporting its topic and events list (`PAYMENTS_TOPIC`, `PAYMENT_EVENTS`).
2. Run `npm run build`. It's imported as `@orders-app/contracts/payments`; the package exports every `src/<domain>/index.ts` automatically.
