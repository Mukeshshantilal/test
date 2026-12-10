export interface AuthUser {
  userId: string
}

/** Demo token map — replace with JWT/session verification in production. */
const TOKENS: Record<string, string> = {
  alice: 'user-alice',
  bob: 'user-bob',
  carol: 'user-carol',
}

export function authenticateToken(token: string | null): AuthUser | null {
  if (!token) return null
  const userId = TOKENS[token]
  if (!userId) return null
  return { userId }
}
