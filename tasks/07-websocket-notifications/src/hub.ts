import type { WebSocket } from 'ws'

const HEARTBEAT_MS = 30_000

export type NotificationPayload = Record<string, unknown>

interface TrackedSocket extends WebSocket {
  isAlive?: boolean
  userId?: string
}

/**
 * In-memory notification hub.
 * Map: userId -> Set of sockets (multiple tabs/devices per user).
 */
export class NotificationHub {
  private readonly connections = new Map<string, Set<TrackedSocket>>()
  private heartbeatTimer: NodeJS.Timeout | null = null

  addConnection(userId: string, socket: TrackedSocket): void {
    socket.userId = userId
    socket.isAlive = true

    let sockets = this.connections.get(userId)
    if (!sockets) {
      sockets = new Set()
      this.connections.set(userId, sockets)
    }
    sockets.add(socket)

    socket.on('pong', () => {
      socket.isAlive = true
    })

    socket.on('close', () => {
      this.removeConnection(userId, socket)
    })

    socket.on('error', () => {
      this.removeConnection(userId, socket)
    })
  }

  removeConnection(userId: string, socket: TrackedSocket): void {
    const sockets = this.connections.get(userId)
    if (!sockets) return

    sockets.delete(socket)
    if (sockets.size === 0) {
      this.connections.delete(userId)
    }
  }

  sendToUser(userId: string, payload: NotificationPayload): number {
    const sockets = this.connections.get(userId)
    if (!sockets || sockets.size === 0) return 0

    const message = JSON.stringify(payload)
    let sent = 0

    for (const socket of sockets) {
      if (socket.readyState === socket.OPEN) {
        socket.send(message)
        sent += 1
      }
    }

    return sent
  }

  broadcast(payload: NotificationPayload): number {
    const message = JSON.stringify(payload)
    let sent = 0

    for (const sockets of this.connections.values()) {
      for (const socket of sockets) {
        if (socket.readyState === socket.OPEN) {
          socket.send(message)
          sent += 1
        }
      }
    }

    return sent
  }

  /** Ping/pong heartbeat — close sockets that miss a pong. */
  startHeartbeat(intervalMs = HEARTBEAT_MS): void {
    if (this.heartbeatTimer) return

    this.heartbeatTimer = setInterval(() => {
      for (const [userId, sockets] of this.connections) {
        for (const socket of [...sockets]) {
          if (socket.isAlive === false) {
            socket.terminate()
            this.removeConnection(userId, socket)
            continue
          }

          socket.isAlive = false
          if (socket.readyState === socket.OPEN) {
            socket.ping()
          }
        }
      }
    }, intervalMs)

    this.heartbeatTimer.unref?.()
  }

  stopHeartbeat(): void {
    if (!this.heartbeatTimer) return
    clearInterval(this.heartbeatTimer)
    this.heartbeatTimer = null
  }

  connectedUserCount(): number {
    return this.connections.size
  }

  connectionCount(): number {
    let total = 0
    for (const sockets of this.connections.values()) {
      total += sockets.size
    }
    return total
  }
}
