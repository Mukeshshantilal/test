import hubSource from '../../tasks/07-websocket-notifications/src/hub.ts?raw'
import { CodeBlock } from '../components/CodeBlock'
import { TaskShell } from '../components/TaskShell'
import { tasks } from '../tasksCatalog'

const task = tasks[6]!

const overview = `Connect:  ws://localhost:3007/ws?token=alice
Demo tokens: alice | bob | carol

POST /notify
{ "userId": "user-alice", "payload": { "type": "order.shipped" } }

POST /notify
{ "broadcast": true, "payload": { "type": "system" } }`

export function WebSocketPage() {
  return (
    <TaskShell task={task}>
      <div className="info-grid">
        <article className="info-card">
          <h2>Hub behavior</h2>
          <ul>
            <li>Auth via <code>?token=</code> on connect</li>
            <li>
              <code>Map&lt;userId, Set&lt;WebSocket&gt;&gt;</code> for multi-tab users
            </li>
            <li>
              <code>sendToUser</code> / <code>broadcast</code>
            </li>
            <li>Disconnect cleanup + ping/pong heartbeat</li>
          </ul>
        </article>
        <article className="info-card">
          <h2>How to run</h2>
          <pre>
            <code>{`npm --prefix tasks/07-websocket-notifications install
npm --prefix tasks/07-websocket-notifications start`}</code>
          </pre>
        </article>
      </div>
      <CodeBlock title="Try it" language="text" code={overview} />
      <CodeBlock title="hub.ts" language="typescript" code={hubSource} />
    </TaskShell>
  )
}
