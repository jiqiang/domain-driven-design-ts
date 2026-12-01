import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Sku } from "./catalog/Sku.ts";
import { Isbn } from "./catalog/Isbn.ts";
import { BookListing } from "./catalog/BookListing.ts";
import { Weight } from "./shipping/Weight.ts";
import { Shipment } from "./shipping/Shipment.ts";

describe("PageTurn Entities", () => {
  describe("Shipment (Shipping)", () => {
    it("walks through the valid lifecycle from Preparing to Delivered", () => {
      const shipment = Shipment.prepare("SHP-100", "ORD-500");
      assert.equal(shipment.status, "Preparing");
      assert.equal(shipment.weight, null);
      assert.equal(shipment.trackingNumber, null);

      const weight = Weight.fromGrams(650);
      shipment.pack(weight);
      assert.equal(shipment.status, "Packed");
      assert.equal(shipment.weight?.equals(weight), true);

      shipment.dispatch("  TRK-98765 ");
      assert.equal(shipment.status, "Dispatched");
      assert.equal(shipment.trackingNumber, "TRK-98765");

      shipment.markDelivered();
      assert.equal(shipment.status, "Delivered");
    });

    it("compares Shipments by identity even when state changes", () => {
      const early = Shipment.prepare("SHP-100", "ORD-500");
      const later = Shipment.prepare("SHP-100", "ORD-500");
      later.pack(Weight.fromGrams(500));
      later.dispatch("TRK-111");

      const other = Shipment.prepare("SHP-200", "ORD-500");

      assert.equal(early.equals(later), true);
      assert.equal(early.equals(other), false);
    });

    it("rejects illegal lifecycle transitions and empty identifiers", () => {
      assert.throws(() => Shipment.prepare(" ", "ORD-1"), /id cannot be empty/);
      assert.throws(() => Shipment.prepare("SHP-1", " "), /orderId cannot be empty/);

      const shipment = Shipment.prepare("SHP-101", "ORD-501");
      assert.throws(() => shipment.dispatch("TRK-1"), /before it is packed/);
      assert.throws(() => shipment.markDelivered(), /while status is "Preparing"/);

      shipment.pack(Weight.fromGrams(400));
      assert.throws(() => shipment.pack(Weight.fromGrams(450)), /while status is "Packed"/);
      assert.throws(() => shipment.dispatch("  "), /Tracking number cannot be empty/);
    });

    it("cancels shipments with a reason", () => {
      const shipment = Shipment.prepare("SHP-102", "ORD-502");
      shipment.cancel("Customer request");
      assert.equal(shipment.status, "Cancelled");
      assert.equal(shipment.cancellationReason, "Customer request");
    });

    it("rejects cancellation without a reason", () => {
      const shipment = Shipment.prepare("SHP-103", "ORD-503");
      assert.throws(() => shipment.cancel(" "), /Cancellation reason cannot be empty/);
    });

    it("rejects cancellation after shipment is dispatched or delivered", () => {
      const shipment = Shipment.prepare("SHP-104", "ORD-504");
      shipment.pack(Weight.fromGrams(500));
      shipment.dispatch("TRK-222");
      assert.throws(() => shipment.cancel("Customer request"), /after it is delivered or dispatched/);

      const deliveredShipment = Shipment.prepare("SHP-105", "ORD-505");
      deliveredShipment.pack(Weight.fromGrams(500));
      deliveredShipment.dispatch("TRK-333");
      deliveredShipment.markDelivered();
      assert.throws(() => deliveredShipment.cancel("Customer request"), /after it is delivered or dispatched/);
    });
  });

  describe("BookListing (Catalog)", () => {
    it("composes Sku and Isbn Value Objects and preserves identity across edits", () => {
      const sku = Sku.create("BK-1001");
      const isbn = Isbn.create("978-0-321-12521-7");

      const original = BookListing.draft({
        sku,
        isbn,
        title: "DDD Intro",
        author: "Eric Evans",
      });
      const edited = BookListing.draft({
        sku: Sku.create("bk-1001"),
        isbn,
        title: "DDD Intro",
        author: "Eric Evans",
      });

      edited.rename("Domain-Driven Design");
      edited.publish();

      assert.equal(edited.title, "Domain-Driven Design");
      assert.equal(edited.status, "Published");
      assert.equal(edited.isbn.value, "9780321125217");
      assert.equal(original.equals(edited), true);
    });

    it("enforces Draft, Published, and Archived lifecycle guards", () => {
      const listing = BookListing.draft({
        sku: Sku.create("BK-2002"),
        isbn: Isbn.create("978-0-13-443442-1"),
        title: "Implementing DDD",
        author: "Vaughn Vernon",
      });

      listing.publish();
      assert.throws(() => listing.publish(), /from status "Published"/);

      listing.archive();
      assert.throws(() => listing.archive(), /already archived/);
      assert.throws(() => listing.publish(), /from status "Archived"/);
      assert.throws(() => listing.rename("New Title"), /Cannot rename archived/);
    });
  });
});
