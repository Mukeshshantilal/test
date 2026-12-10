import { Link } from 'react-router-dom'
import { tasks } from '../tasksCatalog'

export function HomePage() {
  return (
    <div className="home">
      <header className="home__hero">
        <p className="home__eyebrow">Assessment suite</p>
        <h1>Each task has its own page</h1>
        <p>
          Open a task to see a separate UI for that exercise — live demos for React
          work, and dedicated viewers for API, SQL, Redis, and MongoDB.
        </p>
      </header>

      <div className="task-grid">
        {tasks.map((task) => (
          <Link
            key={task.id}
            to={task.path}
            className={`task-card ${task.theme}`}
          >
            <span className="task-card__number">{task.number}</span>
            <span className="task-card__stack">{task.stack}</span>
            <h2>{task.title}</h2>
            <p>{task.summary}</p>
            <span className="task-card__cta">Open task →</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
