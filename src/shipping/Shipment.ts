import { Weight } from "./Weight.ts";

export type ShipmentStatus = "Preparing" | "Packed" | "Dispatched" | "Delivered" | "Cancelled";

/**
 * Entity representing a physical parcel shipment in the Shipping context.
 * Identified by `id` across its lifecycle; references Ordering via `orderId` only.
 */
export class Shipment {
  readonly id: string;
  readonly orderId: string;
  private _status: ShipmentStatus;
  private _weight: Weight | null;
  private _trackingNumber: string | null;
  private _cancellationReason: string | null;

  private constructor(id: string, orderId: string) {
    this.id = id;
    this.orderId = orderId;
    this._status = "Preparing";
    this._weight = null;
    this._trackingNumber = null;
    this._cancellationReason = null;
  }

  static prepare(id: string, orderId: string): Shipment {
    const cleanId = id.trim();
    const cleanOrderId = orderId.trim();
    if (!cleanId) {
      throw new Error("Shipment id cannot be empty.");
    }
    if (!cleanOrderId) {
      throw new Error("Shipment orderId cannot be empty.");
    }
    return new Shipment(cleanId, cleanOrderId);
  }

  get status(): ShipmentStatus {
    return this._status;
  }

  get weight(): Weight | null {
    return this._weight;
  }

  get trackingNumber(): string | null {
    return this._trackingNumber;
  }

  get cancellationReason(): string | null {
    return this._cancellationReason;
  }

  pack(weight: Weight): void {
    if (this._status !== "Preparing") {
      throw new Error(`Cannot pack shipment ${this.id} while status is "${this._status}".`);
    }
    this._weight = weight;
    this._status = "Packed";
  }

  dispatch(trackingNumber: string): void {
    if (this._status !== "Packed") {
      throw new Error(`Cannot dispatch shipment ${this.id} before it is packed.`);
    }
    const cleanTracking = trackingNumber.trim();
    if (!cleanTracking) {
      throw new Error("Tracking number cannot be empty when dispatching a shipment.");
    }
    this._trackingNumber = cleanTracking;
    this._status = "Dispatched";
  }

  markDelivered(): void {
    if (this._status !== "Dispatched") {
      throw new Error(
        `Cannot mark shipment ${this.id} delivered while status is "${this._status}".`
      );
    }
    this._status = "Delivered";
  }

  cancel(reason: string): void {
    if (this._status !== "Preparing" && this._status !== "Packed") {
      throw new Error(`Cannot cancel shipment ${this.id} after it is delivered or dispatched.`);
    }
    const cleanReason = reason.trim();
    if (!cleanReason) {
      throw new Error("Cancellation reason cannot be empty.");
    }
    this._cancellationReason = cleanReason;
    this._status = "Cancelled";
  }

  equals(other: Shipment): boolean {
    return this.id === other.id;
  }
}
