import { type DomainEvent } from "./DomainEvent.ts";

export type EventHandler<T extends DomainEvent = DomainEvent> = (event: T) => void;

/**
 * Lightweight in-memory pub/sub bus for coordinating Bounded Contexts
 * without introducing direct imports or external message brokers.
 */
export class InMemoryEventBus {
  private readonly handlers = new Map<string, EventHandler[]>();

  subscribe<T extends DomainEvent>(
    eventName: T["eventName"],
    handler: EventHandler<T>
  ): void {
    const existing = this.handlers.get(eventName) ?? [];
    existing.push(handler as EventHandler);
    this.handlers.set(eventName, existing);
  }

  publish(event: DomainEvent): void {
    const subscribers = this.handlers.get(event.eventName) ?? [];
    for (const handler of subscribers) {
      handler(event);
    }
  }

  publishAll(events: readonly DomainEvent[]): void {
    for (const event of events) {
      this.publish(event);
    }
  }
}
