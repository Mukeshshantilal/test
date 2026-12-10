# Task 8 — Kafka reliable order pipeline

## Topics

| Topic | Purpose | Key |
| --- | --- | --- |
| `orders` | Canonical “order placed” events from order-service | `order.id` |
| `orders.payment-failed` | Payment failures for compensating / alerting flows | `order.id` |
| `orders.dlq` | Dead-letter for poison / repeatedly failing messages | `order.id` |

Optional follow-on topics if you fan out after success:

- `orders.paid`
- `inventory.reserved`

Keeping a single `orders` topic for the first hop is simpler: every service consumes the same event and owns its own side effects.

## Consumer groups

| Group | Service | Responsibility |
| --- | --- | --- |
| `inventory-service` | Inventory | Decrement stock once per order |
| `payment-service` | Payment | Charge customer once per order |
| `notification-service` | Notification | Email/SMS once per order |
| `analytics-service` | Analytics | Append-only reporting |

Each service gets its **own consumer group** so they each receive every order event independently and scale/partition within their group.

## Idempotency (no double inventory / payment on retry)

- Producer is **idempotent** (`idempotent: true`) and uses `order.id` as the message key for partition affinity.
- Each consumer stores processed order IDs in a durable store keyed by `(service, orderId)` (DB unique constraint or Redis `SETNX`).
- Before mutating state: `if alreadyProcessed(orderId) return; else process + mark`.
- Prefer transactional outbox in order-service: write order + outbox row in one DB transaction, then publish from outbox.

## Payment failure — do other consumers still run?

Yes, with this fan-out design they **can** still run, because groups are independent.

Recommended behavior:

1. Payment consumer fails → retries → eventually publishes to `orders.payment-failed` and/or DLQ; does **not** pretend success.
2. Inventory should either:
   - reserve stock tentatively and release on `payment-failed`, or
   - only decrement after a `orders.paid` event (two-phase / choreography).
3. Notification should send “payment failed” (or wait for paid) rather than “order confirmed”.
4. Analytics still logs the attempt / failure for reporting.

If hard consistency is required (inventory only after paid), **do not** decrement on raw `orders`; subscribe to `orders.paid` instead.

## Manual vs automatic offset commit

| Mode | When |
| --- | --- |
| **Manual commit** | Inventory, payment — commit only after durable side effect + idempotency mark succeeds |
| **Auto commit** | Avoid for money/stock paths; acceptable for pure analytics only if duplicates are harmless |

Pattern for critical consumers:

1. Parse message  
2. Idempotency check  
3. Apply side effect  
4. Persist processed marker  
5. `commitOffsetsIfNecessary` / explicit commit  

Never commit before the side effect is durable.

## Dead-letter topic

- After N retries (or non-retryable errors), publish the original message + error metadata to `orders.dlq`.
- Include headers: `original-topic`, `exception`, `attempt`, `failed-at`.
- Ops / a repair consumer inspects DLQ, fixes data, and republishes to `orders` when safe.
- Keep DLQ retention longer than the main topic.

## Reliability checklist

- Idempotent producer  
- Ordered processing per order via key = `order.id`  
- At-least-once delivery + consumer idempotency  
- Manual offset commits for inventory/payment  
- DLQ for poison messages  
- Separate consumer groups per service  
