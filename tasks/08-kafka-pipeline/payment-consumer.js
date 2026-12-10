// Consumer (payment-service)
import { Kafka } from 'kafkajs'

const kafka = new Kafka({ brokers: ['kafka:9092'] })
const consumer = kafka.consumer({ groupId: 'payment-service' })
const producer = kafka.producer({ idempotent: true })

const chargedOrders = new Set()

async function chargeCustomer(order) {
  // TODO: call payment provider with idempotency key = order.orderId
  if (order.simulateFailure) {
    throw new Error('Payment declined')
  }
  console.log('Charged', order.orderId, order.total)
}

export async function startPaymentConsumer() {
  await consumer.connect()
  await producer.connect()
  await consumer.subscribe({ topic: 'orders', fromBeginning: false })

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) => {
      const order = JSON.parse(message.value.toString())
      const orderId = order.orderId ?? order.id

      if (chargedOrders.has(orderId)) {
        await consumer.commitOffsets([
          { topic, partition, offset: (Number(message.offset) + 1).toString() },
        ])
        return
      }

      try {
        await chargeCustomer(order)
        chargedOrders.add(orderId)

        await producer.send({
          topic: 'orders.paid',
          messages: [
            {
              key: String(orderId),
              value: JSON.stringify({
                eventType: 'order.paid',
                orderId,
                paidAt: new Date().toISOString(),
              }),
            },
          ],
        })
      } catch (err) {
        await producer.send({
          topic: 'orders.payment-failed',
          messages: [
            {
              key: String(orderId),
              value: JSON.stringify({
                eventType: 'order.payment_failed',
                orderId,
                reason: String(err.message ?? err),
                failedAt: new Date().toISOString(),
              }),
            },
          ],
        })
      }

      await consumer.commitOffsets([
        { topic, partition, offset: (Number(message.offset) + 1).toString() },
      ])
    },
  })
}
