// Consumer (inventory-service)
import { Kafka } from 'kafkajs'

const kafka = new Kafka({ brokers: ['kafka:9092'] })
const consumer = kafka.consumer({
  groupId: 'inventory-service',
  // Disable auto-commit so we only advance after a durable side effect
  allowAutoTopicCreation: false,
})

/** Replace with DB unique insert / Redis SETNX in production. */
const processedOrders = new Set()

async function decrementStock(order) {
  // TODO: transactional stock update per SKU
  console.log('Decrement stock for', order.orderId, order.items)
}

async function markProcessed(orderId) {
  processedOrders.add(orderId)
}

async function alreadyProcessed(orderId) {
  return processedOrders.has(orderId)
}

async function sendToDlq(message, error) {
  const producer = kafka.producer({ idempotent: true })
  await producer.connect()
  await producer.send({
    topic: 'orders.dlq',
    messages: [
      {
        key: message.key,
        value: message.value,
        headers: {
          'original-topic': 'orders',
          'consumer-group': 'inventory-service',
          error: String(error?.message ?? error),
          'failed-at': new Date().toISOString(),
        },
      },
    ],
  })
  await producer.disconnect()
}

export async function startInventoryConsumer() {
  await consumer.connect()
  await consumer.subscribe({ topic: 'orders', fromBeginning: false })

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message, heartbeat }) => {
      try {
        const order = JSON.parse(message.value.toString())
        const orderId = order.orderId ?? order.id

        if (await alreadyProcessed(orderId)) {
          await consumer.commitOffsets([
            {
              topic,
              partition,
              offset: (Number(message.offset) + 1).toString(),
            },
          ])
          return
        }

        await decrementStock(order)
        await markProcessed(orderId)
        await heartbeat()

        // Manual commit only after stock change + idempotency mark succeed
        await consumer.commitOffsets([
          {
            topic,
            partition,
            offset: (Number(message.offset) + 1).toString(),
          },
        ])
      } catch (err) {
        console.error('Inventory consumer failed', err)
        await sendToDlq(message, err)
        // Decide: commit to skip poison pill after DLQ, or throw to retry
        await consumer.commitOffsets([
          {
            topic,
            partition,
            offset: (Number(message.offset) + 1).toString(),
          },
        ])
      }
    },
  })
}

// await startInventoryConsumer()
