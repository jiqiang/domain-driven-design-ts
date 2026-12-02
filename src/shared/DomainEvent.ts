/**
 * Base contract for all Domain Events across PageTurn.
 * Events are immutable historical facts named in the past tense
 * (e.g., "OrderPlaced", "ShipmentDispatched").
 */
export interface DomainEvent {
  readonly eventName: string;
  readonly occurredAt: Date;
}
