import { TaskShell } from '../components/TaskShell'
import { CodeBlock } from '../components/CodeBlock'
import { tasks } from '../tasksCatalog'

const task = tasks[2]!

const endpoints = `GET    /tasks
POST   /tasks
PATCH  /tasks/:id
DELETE /tasks/:id

Validation middleware rejects bad POST/PATCH bodies (400).
Missing tasks return 404. Global handler returns { error: message }.`

const run = `npm run server
# API: http://localhost:3001`

export function ExpressApiPage() {
  return (
    <TaskShell task={task}>
      <div className="info-grid">
        <article className="info-card">
          <h2>What this page covers</h2>
          <p>
            A standalone Express app under <code>tasks/03-express-api</code> with
            routes, controllers, validation, and error middleware kept separate.
          </p>
        </article>
        <article className="info-card">
          <h2>How to run</h2>
          <pre>
            <code>{run}</code>
          </pre>
        </article>
      </div>
      <CodeBlock title="Endpoints" language="http" code={endpoints} />
    </TaskShell>
  )
}
