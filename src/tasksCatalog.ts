export type TaskKind = 'live' | 'api' | 'code'

export interface TaskMeta {
  id: string
  slug: string
  number: string
  title: string
  stack: string
  summary: string
  kind: TaskKind
  path: string
  folder: string
  theme: string
}

export const tasks: TaskMeta[] = [
  {
    id: '1',
    slug: 'filterable-table',
    number: '01',
    title: 'Filterable Data Table',
    stack: 'React + TypeScript',
    summary: 'Search, filter active users, and sort columns in a live table.',
    kind: 'live',
    path: '/tasks/filterable-table',
    folder: 'tasks/01-filterable-table',
    theme: 'theme-table',
  },
  {
    id: '2',
    slug: 'shopping-cart',
    number: '02',
    title: 'Shopping Cart',
    stack: 'Redux Toolkit',
    summary: 'Add products, update quantities, and see the cart total update live.',
    kind: 'live',
    path: '/tasks/shopping-cart',
    folder: 'tasks/02-shopping-cart',
    theme: 'theme-cart',
  },
  {
    id: '3',
    slug: 'express-api',
    number: '03',
    title: 'REST Task Manager API',
    stack: 'Node.js + Express',
    summary: 'CRUD tasks with validation middleware and a global error handler.',
    kind: 'api',
    path: '/tasks/express-api',
    folder: 'tasks/03-express-api',
    theme: 'theme-api',
  },
  {
    id: '4',
    slug: 'postgres',
    number: '04',
    title: 'E-commerce SQL',
    stack: 'PostgreSQL',
    summary: 'Schema, order analytics queries, and index recommendations.',
    kind: 'code',
    path: '/tasks/postgres',
    folder: 'tasks/04-postgres',
    theme: 'theme-sql',
  },
  {
    id: '5',
    slug: 'redis-rate-limiter',
    number: '05',
    title: 'Redis Rate Limiter',
    stack: 'Redis + Node.js',
    summary: 'Sliding-window limiter with ZADD, ZREMRANGEBYSCORE, and 429 responses.',
    kind: 'code',
    path: '/tasks/redis-rate-limiter',
    folder: 'tasks/05-redis-rate-limiter',
    theme: 'theme-redis',
  },
  {
    id: '6',
    slug: 'mongodb',
    number: '06',
    title: 'MongoDB Aggregations',
    stack: 'MongoDB',
    summary: 'Tag counts, author engagement ratios, and monthly view rollups.',
    kind: 'code',
    path: '/tasks/mongodb',
    folder: 'tasks/06-mongodb',
    theme: 'theme-mongo',
  },
  {
    id: '7',
    slug: 'websocket-notifications',
    number: '07',
    title: 'Live Notification Hub',
    stack: 'WebSocket + Node.js',
    summary: 'Auth on connect, multi-tab user map, sendToUser, broadcast, heartbeat.',
    kind: 'api',
    path: '/tasks/websocket-notifications',
    folder: 'tasks/07-websocket-notifications',
    theme: 'theme-ws',
  },
  {
    id: '8',
    slug: 'kafka-pipeline',
    number: '08',
    title: 'Kafka Order Pipeline',
    stack: 'Kafka',
    summary: 'Topics, consumer groups, idempotency, offsets, and DLQ design.',
    kind: 'code',
    path: '/tasks/kafka-pipeline',
    folder: 'tasks/08-kafka-pipeline',
    theme: 'theme-kafka',
  },
]
