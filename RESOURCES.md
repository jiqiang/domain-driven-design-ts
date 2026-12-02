# Domain-Driven Design Resources

## Knowledge

- [Reference: _Domain-Driven Design Reference_ by Eric Evans (PDF)](https://domainlanguage.com/ddd/reference/)
  Free official pattern summary by the creator of DDD. Use for: checking canonical definitions of strategic and tactical patterns.
- [Article: "Ubiquitous Language" by Martin Fowler](https://martinfowler.com/bliki/UbiquitousLanguage.html)
  Concise explanation of how a rigorous shared vocabulary removes translation errors between domain experts and code. Use for: naming discipline and domain conversations.
- [Article: "Bounded Context" by Martin Fowler](https://martinfowler.com/bliki/BoundedContext.html)
  Clear explanation of why a single unified enterprise model fails and how meaning shifts mark context boundaries. Use for: splitting domains and Context Mapping.
- [Article: "Value Object" by Martin Fowler](https://martinfowler.com/bliki/ValueObject.html)
  Concise definition of Value Objects, equality by value vs. identity, and why JavaScript/TypeScript need explicit equality and immutability. Use for: Lesson 02 and distinguishing Value Objects from Entities.
- [Article: "Evans Classification" by Martin Fowler](https://martinfowler.com/bliki/EvansClassification.html)
  Concise distinction between Entities, Value Objects, and Services from Eric Evans' book. Use for: deciding whether a concept should be an Entity or a Value Object.
- [Article: "Anemic Domain Model" by Martin Fowler](https://martinfowler.com/bliki/AnemicDomainModel.html)
  Why objects that are mere bags of getters/setters with logic pulled into Services defeat the point of DDD. Use for: keeping domain behavior inside Entities.
- [Article: "DDD Aggregate" by Martin Fowler](https://martinfowler.com/bliki/DDD_Aggregate.html)
  Concise definition of Aggregates, Aggregate Roots, and treating a cluster of objects (like Order and LineItems) as a single consistency unit. Use for: Lesson 04 and Aggregate Root boundaries.
- [Essay Series: "Effective Aggregate Design" by Vaughn Vernon](https://www.dddcommunity.org/library/vernon_2011/)
  Classic 3-part guide to the four rules of Aggregate boundaries and invariants. Use for: designing small, consistent Aggregates in later lessons.
- [Pattern Draft: "Domain Event" by Martin Fowler](https://martinfowler.com/eaaDev/DomainEvent.html)
  Canonical pattern description of capturing something interesting that happened in the domain as an immutable event object. Use for: Lesson 05 and designing past-tense Domain Events.
- [Article: "What do you mean by 'Event-Driven'?" by Martin Fowler](https://martinfowler.com/articles/201701-event-driven.html)
  Clarifies Event Notification vs. Event-Carried State Transfer vs. Event Sourcing so teams don't conflate them. Use for: Lesson 05 and deciding what payload a Domain Event should carry.
- [Guide & Repo: DDD with TypeScript by Khalil Stemmler](https://khalilstemmler.com/) ([GitHub: stemmlerjs/ddd-forum](https://github.com/stemmlerjs/ddd-forum))
  Practical TypeScript implementations of Entities, Value Objects, Aggregates, and Domain Events. Use for: seeing idiomatic TypeScript patterns (while skipping its Express/ORM infrastructure).
- [Toolkit: DDD Crew on GitHub](https://github.com/ddd-crew)
  Community-maintained Starter Modelling Process, Bounded Context Canvas, and curated free DDD learning list. Use for: strategic modeling canvases and workshop templates.

## Wisdom (Communities)

- [Virtual DDD (Website & Discord)](https://virtualddd.com)
  Volunteer-run practitioner community hosting live sessions, book clubs, and the main DDD/CQRS/ES Discord server. Use for: getting experienced practitioners to review your Bounded Context boundaries and Aggregate designs.
- [DDD Crew Community](https://github.com/ddd-crew)
  Open-source collaborative modeling community. Use for: sharing modeling artifacts and discussing strategic design tradeoffs.

## Gaps

- Minimal-infrastructure, pure-TypeScript end-to-end DDD examples (most public TypeScript DDD repos mix in Express, ORMs, and heavy base-class ceremony). Our workspace's **PageTurn** project fills this gap.
