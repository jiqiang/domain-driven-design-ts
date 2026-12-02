import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Money } from "./ordering/Money.ts";
import { LineItem } from "./ordering/LineItem.ts";
import { Order } from "./ordering/Order.ts";

describe("PageTurn Aggregates", () => {
  describe("Order Aggregate (Ordering)", () => {
    it("adds items, merges duplicate SKUs, computes total, and places the order", () => {
      const order = Order.createDraft("ORD-500", "CUST-42", "USD");
      assert.equal(order.status, "Draft");
      assert.equal(order.total.equals(Money.zero("USD")), true);

      order.addItem("BK-1001", Money.of(2500, "USD"), 2);
      order.addItem("bk-1001", Money.of(2500, "USD"), 1);
      order.addItem("BK-2002", Money.of(1500, "USD"), 1);

      assert.equal(order.items.length, 2);
      assert.equal(order.totalQuantity, 4);
      assert.equal(order.total.equals(Money.of(9000, "USD")), true);

      order.place();
      assert.equal(order.status, "Placed");
    });

    it("enforces multi-object invariants through the Aggregate Root", () => {
      const order = Order.createDraft("ORD-501", "CUST-42", "USD");

      // Cannot place an empty order
      assert.throws(() => order.place(), /Cannot place empty order/);

      // Cannot mix currencies inside one order
      assert.throws(
        () => order.addItem("BK-1001", Money.of(2500, "AUD"), 1),
        /Cannot add AUD item to USD order/
      );

      // Cannot edit items after placement
      order.addItem("BK-1001", Money.of(2500, "USD"), 1);
      order.place();
      assert.throws(
        () => order.addItem("BK-2002", Money.of(1000, "USD"), 1),
        /while status is "Placed"/
      );
      assert.throws(
        () => order.removeItem("BK-1001"),
        /while status is "Placed"/
      );
    });

    it("protects its internal LineItem collection from external mutation", () => {
      const order = Order.createDraft("ORD-502", "CUST-42", "USD");
      order.addItem("BK-1001", Money.of(2000, "USD"), 1);

      const snapshot = order.items as LineItem[];
      assert.throws(() => {
        snapshot.push(LineItem.create("BK-9999", Money.of(100, "USD"), 99));
      }, TypeError);

      assert.equal(order.items.length, 1);
      assert.equal(order.total.equals(Money.of(2000, "USD")), true);
    });

    it("removes items while Draft and supports cancellation", () => {
      const order = Order.createDraft("ORD-503", "CUST-42", "USD");
      order.addItem("BK-1001", Money.of(2000, "USD"), 1);
      order.removeItem("BK-1001");
      assert.equal(order.items.length, 0);
      assert.throws(() => order.removeItem("BK-1001"), /is not in order/);

      order.cancel();
      assert.equal(order.status, "Cancelled");
      assert.throws(() => order.cancel(), /already cancelled/);
    });

    it("enforces maximum total quantity", () => {
      const order = Order.createDraft("ORD-504", "CUST-42", "USD");
      for (let i = 0; i < 20; i++) {
        order.addItem(`BK-${i}`, Money.of(100, "USD"), 1);
      }
      assert.throws(() => order.addItem("BK-999", Money.of(100, "USD"), 1), /exceed the maximum total quantity of 20/);
    });
  });
});
