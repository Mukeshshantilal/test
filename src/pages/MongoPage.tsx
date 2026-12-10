import aggregations from '../../tasks/06-mongodb/aggregations.js?raw'
import { CodeBlock } from '../components/CodeBlock'
import { TaskShell } from '../components/TaskShell'
import { tasks } from '../tasksCatalog'

const task = tasks[5]!

export function MongoPage() {
  return (
    <TaskShell task={task}>
      <CodeBlock title="aggregations.js" language="javascript" code={aggregations} />
    </TaskShell>
  )
}
