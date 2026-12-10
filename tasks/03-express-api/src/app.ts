import express from 'express'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import tasksRouter from './routes/tasks.js'

const app = express()

app.use(express.json())

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true })
})

app.use('/tasks', tasksRouter)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
