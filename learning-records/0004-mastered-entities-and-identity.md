# Demonstrated Mastery: Entities & Identity

The learner scored 4/4 on Lesson 03's Entities & Identity quiz and independently implemented `cancel(reason: string)` on `src/shipping/Shipment.ts` (extending `ShipmentStatus` with `"Cancelled"`, storing `_cancellationReason`, validating non-empty reasons, and blocking cancellation after dispatch/delivery) along with three unit tests in `src/entities.test.ts`.

## Evidence
- 4/4 on Lesson 03 retrieval quiz (`0003-entities-and-identity.html`).
- Working `Shipment.cancel()` implementation and 3 passing tests in `src/entities.test.ts` (all 20 workspace tests pass).

## Implications
- Single-object Entity identity, lifecycle guards, and avoiding the Anemic Domain Model are solid.
- Ready for **Lesson 04: Aggregates & Consistency Boundaries** — protecting multi-object invariants through an Aggregate Root (`Order` + `LineItem` in `src/ordering/`), keeping Aggregates small, and referencing other Aggregates by ID only.
- Note for feedback: `Shipment.cancel()` also blocks double-cancellation, though its error message currently says `"after it is delivered or dispatched"` even when status is already `"Cancelled"` — a good micro-habit to mention gently.
