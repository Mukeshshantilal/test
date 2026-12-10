import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { TaskMeta } from '../tasksCatalog'

interface TaskShellProps {
  task: TaskMeta
  children: ReactNode
}

export function TaskShell({ task, children }: TaskShellProps) {
  return (
    <div className={`task-page ${task.theme}`}>
      <div className="task-page__inner">
        <Link className="back-link" to="/">
          ← All tasks
        </Link>

        <header className="task-hero">
          <p className="task-hero__eyebrow">
            Task {task.number} · {task.stack}
          </p>
          <h1>{task.title}</h1>
          <p className="task-hero__summary">{task.summary}</p>
          <p className="task-hero__folder">
            Files: <code>{task.folder}</code>
          </p>
        </header>

        <div className="task-body">{children}</div>
      </div>
    </div>
  )
}
