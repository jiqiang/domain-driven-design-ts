import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Money } from "./ordering/Money.ts";
import { Order } from "./ordering/Order.ts";
import { type OrderPlaced } from "./ordering/events.ts";
import { InMemoryEventBus } from "./shared/EventBus.ts";
import { Shipment } from "./shipping/Shipment.ts";
import {
  createOrderPlacedHandler,
  type OrderPlacedNotification,
} from "./shipping/OrderPlacedHandler.ts";

describe("PageTurn Domain Events", () => {
  it("records an immutable OrderPlaced event when placed and clears on pull", () => {
    const order = Order.createDraft("ORD-600", "CUST-7", "USD");
    order.addItem("BK-1001", Money.of(2500, "USD"), 2);
    order.place();

    const events = order.pullDomainEvents();
    assert.equal(events.length, 1);

    const placed = events[0] as OrderPlaced;
    assert.equal(placed.eventName, "OrderPlaced");
    assert.equal(placed.orderId, "ORD-600");
    assert.equal(placed.customerId, "CUST-7");
    assert.equal(placed.totalCents, 5000);
    assert.equal(placed.currency, "USD");
    assert.deepEqual(placed.items, [{ sku: "BK-1001", quantity: 2 }]);
    assert.ok(placed.occurredAt instanceof Date);
    assert.equal(Object.isFrozen(placed), true);

    // Pulling again returns an empty list so events are never published twice
    assert.equal(order.pullDomainEvents().length, 0);
  });

  it("does not record any Domain Events when place() fails an invariant", () => {
    const order = Order.createDraft("ORD-601", "CUST-7", "USD");
    assert.throws(() => order.place(), /Cannot place empty order/);
    assert.equal(order.pullDomainEvents().length, 0);
  });

  it("coordinates Ordering and Shipping via InMemoryEventBus without cross-context imports", () => {
    const bus = new InMemoryEventBus();
    const preparedShipments: Shipment[] = [];

    bus.subscribe<OrderPlacedNotification>(
      "OrderPlaced",
      createOrderPlacedHandler((shipment) => preparedShipments.push(shipment))
    );

    const order = Order.createDraft("ORD-602", "CUST-9", "AUD");
    order.addItem("BK-2002", Money.of(3200, "AUD"), 1);
    order.place();

    bus.publishAll(order.pullDomainEvents());

    assert.equal(preparedShipments.length, 1);
    assert.equal(preparedShipments[0].id, "SHP-ORD-602");
    assert.equal(preparedShipments[0].orderId, "ORD-602");
    assert.equal(preparedShipments[0].status, "Preparing");
  });
});
