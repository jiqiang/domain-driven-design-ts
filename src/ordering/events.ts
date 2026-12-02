import { type DomainEvent } from "../shared/DomainEvent.ts";
import { type Currency } from "./Money.ts";

export interface OrderPlacedItem {
  readonly sku: string;
  readonly quantity: number;
}

/**
 * Past-tense Domain Event recorded when an Order transitions from Draft to Placed.
 * Carries plain, immutable facts so downstream contexts (like Shipping)
 * do not depend on Ordering's internal LineItem or Money classes.
 */
export interface OrderPlaced extends DomainEvent {
  readonly eventName: "OrderPlaced";
  readonly orderId: string;
  readonly customerId: string;
  readonly items: readonly OrderPlacedItem[];
  readonly totalCents: number;
  readonly currency: Currency;
}
