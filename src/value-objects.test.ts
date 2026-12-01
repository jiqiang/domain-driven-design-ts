// @ts-ignore Node.js type definitions are not configured in this project.
import { describe, it } from "node:test";
// @ts-ignore Node.js type definitions are not configured in this project.
import assert from "node:assert/strict";
import { Sku } from "./catalog/Sku.ts";
import { Money } from "./ordering/Money.ts";
import { Weight } from "./shipping/Weight.ts";
import { Isbn } from "./catalog/Isbn.ts";

describe("PageTurn Value Objects", () => {
  describe("Sku (Catalog)", () => {
    it("normalizes whitespace and casing", () => {
      const sku = Sku.create("  bk-1001 ");
      assert.equal(sku.value, "BK-1001");
      assert.equal(sku.toString(), "BK-1001");
    });

    it("uses structural equality rather than reference identity", () => {
      const a = Sku.create("BK-1001");
      const b = Sku.create("bk-1001");
      assert.notEqual(a, b);
      assert.equal(a.equals(b), true);
    });

    it("rejects invalid SKU formats", () => {
      assert.throws(() => Sku.create("123"), /Invalid SKU/);
      assert.throws(() => Sku.create("BK-12"), /Invalid SKU/);
    });
  });

  describe("Isbn (Catalog)", () => {
    it("normalizes whitespace and hyphen", () => {
      const isbn = Isbn.create(" 978-0-321-12521-7");
      assert.equal(isbn.value, "9780321125217");
      assert.equal(isbn.toString(), "9780321125217");
    });

    it("uses structural equality rather than reference identity", () => {
      const a = Isbn.create("9780321125217");
      const b = Isbn.create("9780321125217");
      assert.notEqual(a, b);
      assert.equal(a.equals(b), true);
    });

    it("rejects invalid ISBN formats", () => {
      assert.throws(() => Isbn.create("123"), /Invalid ISBN-13/);
      assert.throws(() => Isbn.create("BK-12"), /Invalid ISBN-13/);
    });
  });

  describe("Money (Ordering)", () => {
    it("compares amounts and currencies by value", () => {
      const a = Money.of(1999, "USD");
      const b = Money.of(1999, "USD");
      const c = Money.of(1999, "AUD");
      assert.notEqual(a, b);
      assert.equal(a.equals(b), true);
      assert.equal(a.equals(c), false);
    });

    it("is immutable on add and multiply", () => {
      const price = Money.of(1500, "USD");
      const tax = Money.of(150, "USD");
      const total = price.add(tax);
      const twoCopies = price.multiply(2);

      assert.equal(price.cents, 1500);
      assert.equal(total.cents, 1650);
      assert.equal(twoCopies.cents, 3000);
      assert.equal(total.format(), "USD 16.50");
    });

    it("rejects adding different currencies", () => {
      const usd = Money.of(1000, "USD");
      const aud = Money.of(1000, "AUD");
      assert.throws(() => usd.add(aud), /Cannot add AUD to USD/);
    });

    it("rejects negative or fractional cents", () => {
      assert.throws(() => Money.of(-1, "USD"), /non-negative integer/);
      assert.throws(() => Money.of(12.5, "USD"), /non-negative integer/);
    });
  });

  describe("Weight (Shipping)", () => {
    it("adds weights immutably and checks heavy parcel threshold", () => {
      const book = Weight.fromGrams(450);
      const box = Weight.fromGrams(4550);
      const parcel = book.add(box);

      assert.equal(book.grams, 450);
      assert.equal(book.isHeavyParcel(), false);
      assert.equal(parcel.grams, 5000);
      assert.equal(parcel.toKilograms(), 5);
      assert.equal(parcel.isHeavyParcel(), true);
      assert.equal(parcel.equals(Weight.fromGrams(5000)), true);
    });

    it("rejects zero, negative, or fractional grams", () => {
      assert.throws(() => Weight.fromGrams(0), /positive whole number/);
      assert.throws(() => Weight.fromGrams(-100), /positive whole number/);
      assert.throws(() => Weight.fromGrams(12.5), /positive whole number/);
    });
  });
});
