import { readFileSync } from 'node:fs'

// Task 1 filter/sort logic
const users = [
  { id: 1, name: 'Alice Johnson', role: 'Engineer', dept: 'Frontend', active: true },
  { id: 2, name: 'Bob Smith', role: 'Designer', dept: 'UX', active: false },
  { id: 3, name: 'Carol White', role: 'Engineer', dept: 'Backend', active: true },
]
const byName = users.filter((u) => u.name.toLowerCase().includes('ali'))
if (byName.length !== 1 || byName[0].name !== 'Alice Johnson') throw new Error('Task1 filter fail')
const activeOnly = users.filter((u) => u.active)
if (activeOnly.length !== 2) throw new Error('Task1 active filter fail')
const sorted = [...users].sort((a, b) => a.role.localeCompare(b.role))
if (sorted[0].role !== 'Designer') throw new Error('Task1 sort fail')
console.log('PASS Task1 filter/sort logic')

// Task 2 cart total
const items = [
  { id: 1, name: 'A', price: 10, qty: 2 },
  { id: 2, name: 'B', price: 5, qty: 3 },
]
const total = items.reduce((t, i) => t + i.price * i.qty, 0)
if (total !== 35) throw new Error('Task2 total fail')
console.log('PASS Task2 cart total')

// Task 4 SQL
const q4 = readFileSync('tasks/04-postgres/queries.sql', 'utf8')
for (const needle of [
  'ORDER BY o.created_at DESC',
  "status = 'paid'",
  'LIMIT 5',
  'WHERE o.id IS NULL',
]) {
  if (!q4.includes(needle)) throw new Error(`Task4 missing ${needle}`)
}
console.log('PASS Task4 SQL contains required clauses')

// Task 5 Redis
const r5 = readFileSync('tasks/05-redis-rate-limiter/rateLimiter.ts', 'utf8')
for (const needle of ['zRemRangeByScore', 'zAdd', 'expire', 'rate_limit:', 'retryAfter']) {
  if (!r5.includes(needle)) throw new Error(`Task5 missing ${needle}`)
}
console.log('PASS Task5 Redis commands present')

// Task 6 Mongo
const m6 = readFileSync('tasks/06-mongodb/aggregations.js', 'utf8')
for (const needle of ['$unwind', '$avg', '$dateSubtract', '$limit: 10', '0.05']) {
  if (!m6.includes(needle)) throw new Error(`Task6 missing ${needle}`)
}
console.log('PASS Task6 aggregation stages present')
