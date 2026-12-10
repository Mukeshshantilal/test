import { UserTable } from '../../tasks/01-filterable-table'
import { TaskShell } from '../components/TaskShell'
import { tasks } from '../tasksCatalog'

const task = tasks[0]!

export function FilterableTablePage() {
  return (
    <TaskShell task={task}>
      <UserTable />
    </TaskShell>
  )
}
