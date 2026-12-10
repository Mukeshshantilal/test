import { createServer } from 'node:http'
import { WebSocketServer, type WebSocket } from 'ws'
import { authenticateToken } from './auth.js'
import { NotificationHub } from './hub.js'

const PORT = Number(process.env.PORT) || 3007
const hub = new NotificationHub()

const server = createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(
      JSON.stringify({
        ok: true,
        users: hub.connectedUserCount(),
        connections: hub.connectionCount(),
      }),
    )
    return
  }

  if (req.method === 'POST' && req.url === '/notify') {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk
    })
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body) as {
          userId?: string
          broadcast?: boolean
          payload?: Record<string, unknown>
        }
        const payload = parsed.payload ?? { type: 'notification', at: new Date().toISOString() }

        const sent = parsed.broadcast
          ? hub.broadcast(payload)
          : parsed.userId
            ? hub.sendToUser(parsed.userId, payload)
            : 0

        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ sent }))
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Invalid JSON body' }))
      }
    })
    return
  }

  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: 'Not found' }))
})

const wss = new WebSocketServer({ server, path: '/ws' })

wss.on('connection', (socket: WebSocket, req) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
  const token = url.searchParams.get('token')
  const user = authenticateToken(token)

  if (!user) {
    socket.close(1008, 'Unauthorized')
    return
  }

  hub.addConnection(user.userId, socket)
  socket.send(
    JSON.stringify({
      type: 'connected',
      userId: user.userId,
      at: new Date().toISOString(),
    }),
  )
})

hub.startHeartbeat()

server.listen(PORT, () => {
  console.log(`WebSocket notification hub on ws://localhost:${PORT}/ws?token=alice`)
  console.log(`Health: http://localhost:${PORT}/health`)
  console.log(`Notify: POST http://localhost:${PORT}/notify`)
})
