import { type DomainEvent } from "../shared/DomainEvent.ts";
import { Shipment } from "./Shipment.ts";

/**
 * Narrow structural contract describing only what Shipping cares about
 * when an Order is placed. Shipping never imports from src/ordering/.
 */
export interface OrderPlacedNotification extends DomainEvent {
  readonly eventName: "OrderPlaced";
  readonly orderId: string;
}

/**
 * Creates a subscriber that prepares a new Shipment whenever an OrderPlaced event arrives.
 */
export function createOrderPlacedHandler(
  onShipmentPrepared: (shipment: Shipment) => void
): (event: OrderPlacedNotification) => void {
  return (event: OrderPlacedNotification) => {
    const shipment = Shipment.prepare(`SHP-${event.orderId}`, event.orderId);
    onShipmentPrepared(shipment);
  };
}
