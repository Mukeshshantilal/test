import design from '../../tasks/08-kafka-pipeline/DESIGN.md?raw'
import producer from '../../tasks/08-kafka-pipeline/producer.js?raw'
import inventory from '../../tasks/08-kafka-pipeline/inventory-consumer.js?raw'
import { CodeBlock } from '../components/CodeBlock'
import { TaskShell } from '../components/TaskShell'
import { tasks } from '../tasksCatalog'

const task = tasks[7]!

export function KafkaPage() {
  return (
    <TaskShell task={task}>
      <div className="info-grid">
        <article className="info-card">
          <h2>Topics</h2>
          <ul>
            <li>
              <code>orders</code> — order placed
            </li>
            <li>
              <code>orders.paid</code> / <code>orders.payment-failed</code>
            </li>
            <li>
              <code>orders.dlq</code> — dead letter
            </li>
          </ul>
        </article>
        <article className="info-card">
          <h2>Consumer groups</h2>
          <ul>
            <li>inventory-service</li>
            <li>payment-service</li>
            <li>notification-service</li>
            <li>analytics-service</li>
          </ul>
        </article>
      </div>
      <CodeBlock title="DESIGN.md" language="markdown" code={design} />
      <CodeBlock title="producer.js" language="javascript" code={producer} />
      <CodeBlock title="inventory-consumer.js" language="javascript" code={inventory} />
    </TaskShell>
  )
}
