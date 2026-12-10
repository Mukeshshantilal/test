// Producer (order-service)
import { Kafka } from 'kafkajs'

const kafka = new Kafka({ brokers: ['kafka:9092'] })
const producer = kafka.producer({
  idempotent: true,
  maxInFlightRequests: 1,
  transactionalId: 'order-service-producer',
})

/**
 * Publish an order-placed event.
 * Key = order.id so all events for one order land on the same partition.
 */
export async function publishOrder(order) {
  await producer.connect()

  await producer.send({
    topic: 'orders',
    messages: [
      {
        key: String(order.id),
        value: JSON.stringify({
          eventType: 'order.placed',
          orderId: order.id,
          customerId: order.customerId,
          items: order.items,
          total: order.total,
          placedAt: order.placedAt ?? new Date().toISOString(),
        }),
        headers: {
          'event-type': 'order.placed',
          'content-type': 'application/json',
        },
      },
    ],
  })
}

// Example:
// await publishOrder({ id: 'ord_1', customerId: 'cust_1', items: [], total: 42 })
