import schema from '../../tasks/04-postgres/schema.sql?raw'
import queries from '../../tasks/04-postgres/queries.sql?raw'
import indexes from '../../tasks/04-postgres/indexes.sql?raw'
import { CodeBlock } from '../components/CodeBlock'
import { TaskShell } from '../components/TaskShell'
import { tasks } from '../tasksCatalog'

const task = tasks[3]!

export function PostgresPage() {
  return (
    <TaskShell task={task}>
      <CodeBlock title="Schema" language="sql" code={schema} />
      <CodeBlock title="Queries" language="sql" code={queries} />
      <CodeBlock title="Indexes" language="sql" code={indexes} />
    </TaskShell>
  )
}
