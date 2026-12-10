import rateLimiter from '../../tasks/05-redis-rate-limiter/rateLimiter.js?raw'
import { CodeBlock } from '../components/CodeBlock'
import { TaskShell } from '../components/TaskShell'
import { tasks } from '../tasksCatalog'

const task = tasks[4]!

export function RedisPage() {
  return (
    <TaskShell task={task}>
      <div className="info-grid">
        <article className="info-card">
          <h2>Behavior</h2>
          <ul>
            <li>Key: <code>rate_limit:{'{userId}'}</code></li>
            <li>100 requests / user / minute sliding window</li>
            <li>429 + <code>Retry-After</code> when exceeded</li>
            <li>TTL on the Redis key to avoid leaks</li>
          </ul>
        </article>
      </div>
      <CodeBlock title="rateLimiter.js" language="javascript" code={rateLimiter} />
    </TaskShell>
  )
}
