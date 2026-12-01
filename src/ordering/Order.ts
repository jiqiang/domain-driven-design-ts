import { type Currency, Money } from "./Money.ts";
import { LineItem } from "./LineItem.ts";

export type OrderStatus = "Draft" | "Placed" | "Cancelled";

/**
 * Aggregate Root for the Ordering Bounded Context.
 * Owns its LineItems and enforces all multi-object invariants:
 * - Only Draft orders may add or remove items.
 * - Every LineItem must match the Order's currency.
 * - An Order cannot be placed with zero items.
 * - References other Aggregates (Customer, BookListing) by ID only.
 */
export class Order {
  readonly id: string;
  readonly customerId: string;
  readonly currency: Currency;
  private _status: OrderStatus;
  private readonly _items: Map<string, LineItem>;

  private constructor(id: string, customerId: string, currency: Currency) {
    this.id = id;
    this.customerId = customerId;
    this.currency = currency;
    this._status = "Draft";
    this._items = new Map();
  }

  static createDraft(id: string, customerId: string, currency: Currency): Order {
    const cleanId = id.trim();
    const cleanCustomerId = customerId.trim();
    if (!cleanId) {
      throw new Error("Order id cannot be empty.");
    }
    if (!cleanCustomerId) {
      throw new Error("Order customerId cannot be empty.");
    }
    return new Order(cleanId, cleanCustomerId, currency);
  }

  get status(): OrderStatus {
    return this._status;
  }

  /**
   * Returns a frozen snapshot so external callers cannot mutate the internal collection
   * and bypass the Aggregate Root's invariants.
   */
  get items(): readonly LineItem[] {
    return Object.freeze(Array.from(this._items.values()));
  }

  get totalQuantity(): number {
    let count = 0;
    for (const item of this._items.values()) {
      count += item.quantity;
    }
    return count;
  }

  get total(): Money {
    let sum = Money.zero(this.currency);
    for (const item of this._items.values()) {
      sum = sum.add(item.subtotal());
    }
    return sum;
  }

  addItem(sku: string, unitPrice: Money, quantity: number): void {
    this.ensureDraft("add items to");

    if (unitPrice.currency !== this.currency) {
      throw new Error(
        `Cannot add ${unitPrice.currency} item to ${this.currency} order ${this.id}.`
      );
    }

    const incoming = LineItem.create(sku, unitPrice, quantity);
    const existing = this._items.get(incoming.sku);

    if (existing) {
      if (!existing.unitPrice.equals(incoming.unitPrice)) {
        throw new Error(
          `Unit price mismatch for SKU ${incoming.sku} in order ${this.id}.`
        );
      }
      this._items.set(incoming.sku, existing.withQuantity(existing.quantity + incoming.quantity));
    } else {
      this._items.set(incoming.sku, incoming);
    }
  }

  removeItem(sku: string): void {
    this.ensureDraft("remove items from");
    const cleanSku = sku.trim().toUpperCase();
    if (!this._items.delete(cleanSku)) {
      throw new Error(`SKU ${cleanSku} is not in order ${this.id}.`);
    }
  }

  place(): void {
    this.ensureDraft("place");
    if (this._items.size === 0) {
      throw new Error(`Cannot place empty order ${this.id}.`);
    }
    this._status = "Placed";
  }

  cancel(): void {
    if (this._status === "Cancelled") {
      throw new Error(`Order ${this.id} is already cancelled.`);
    }
    this._status = "Cancelled";
  }

  equals(other: Order): boolean {
    return this.id === other.id;
  }

  private ensureDraft(action: string): void {
    if (this._status !== "Draft") {
      throw new Error(
        `Cannot ${action} order ${this.id} while status is "${this._status}".`
      );
    }
  }
}
