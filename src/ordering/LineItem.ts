import { Money } from "./Money.ts";

/**
 * Immutable Value Object representing a single line inside an Order Aggregate.
 * References Catalog solely by `sku` string—never by a direct BookListing reference.
 */
export class LineItem {
  readonly sku: string;
  readonly unitPrice: Money;
  readonly quantity: number;

  private constructor(sku: string, unitPrice: Money, quantity: number) {
    this.sku = sku;
    this.unitPrice = unitPrice;
    this.quantity = quantity;
    Object.freeze(this);
  }

  static create(sku: string, unitPrice: Money, quantity: number): LineItem {
    const cleanSku = sku.trim().toUpperCase();
    if (!cleanSku) {
      throw new Error("LineItem sku cannot be empty.");
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`LineItem quantity must be a positive integer, got ${quantity}.`);
    }
    return new LineItem(cleanSku, unitPrice, quantity);
  }

  subtotal(): Money {
    return this.unitPrice.multiply(this.quantity);
  }

  withQuantity(newQuantity: number): LineItem {
    return LineItem.create(this.sku, this.unitPrice, newQuantity);
  }

  equals(other: LineItem): boolean {
    return (
      this.sku === other.sku &&
      this.unitPrice.equals(other.unitPrice) &&
      this.quantity === other.quantity
    );
  }
}
