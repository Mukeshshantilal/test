import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { users } from './data'
import type { SortColumn, SortDirection, User } from './types'
import './styles.css'

function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  const search = params.get('q') ?? ''
  const activeOnly = params.get('active') === '1'
  const sortByParam = params.get('sort')
  const sortBy: SortColumn | null =
    sortByParam === 'name' ||
    sortByParam === 'role' ||
    sortByParam === 'dept' ||
    sortByParam === 'active'
      ? sortByParam
      : null
  const dirParam = params.get('dir')
  const sortDir: SortDirection = dirParam === 'desc' ? 'desc' : 'asc'
  return { search, activeOnly, sortBy, sortDir }
}

function highlightMatch(text: string, query: string): ReactNode {
  const trimmed = query.trim()
  if (!trimmed) return text

  const lowerText = text.toLowerCase()
  const lowerQuery = trimmed.toLowerCase()
  const parts: ReactNode[] = []
  let start = 0
  let index = lowerText.indexOf(lowerQuery, start)
  let key = 0

  while (index !== -1) {
    if (index > start) {
      parts.push(text.slice(start, index))
    }
    parts.push(
      <mark key={key++} className="highlight">
        {text.slice(index, index + trimmed.length)}
      </mark>,
    )
    start = index + trimmed.length
    index = lowerText.indexOf(lowerQuery, start)
  }

  if (start < text.length) {
    parts.push(text.slice(start))
  }

  return parts
}

function compareUsers(a: User, b: User, column: SortColumn, direction: SortDirection): number {
  let result: number

  switch (column) {
    case 'name':
      result = a.name.localeCompare(b.name)
      break
    case 'role':
      result = a.role.localeCompare(b.role)
      break
    case 'dept':
      result = a.dept.localeCompare(b.dept)
      break
    case 'active':
      result = Number(a.active) - Number(b.active)
      break
    default: {
      const _exhaustive: never = column
      return _exhaustive
    }
  }

  return direction === 'asc' ? result : -result
}

export function UserTable() {
  const initial = readUrlState()
  const [search, setSearch] = useState(initial.search)
  const [activeOnly, setActiveOnly] = useState(initial.activeOnly)
  const [sortBy, setSortBy] = useState<SortColumn | null>(initial.sortBy)
  const [sortDir, setSortDir] = useState<SortDirection>(initial.sortDir)

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    if (activeOnly) params.set('active', '1')
    if (sortBy) {
      params.set('sort', sortBy)
      params.set('dir', sortDir)
    }
    const query = params.toString()
    const next = query ? `?${query}` : window.location.pathname
    window.history.replaceState(null, '', next)
  }, [search, activeOnly, sortBy, sortDir])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    let result = users.filter((user) => {
      if (activeOnly && !user.active) return false
      if (query && !user.name.toLowerCase().includes(query)) return false
      return true
    })

    if (sortBy) {
      result = [...result].sort((a, b) => compareUsers(a, b, sortBy, sortDir))
    }

    return result
  }, [search, activeOnly, sortBy, sortDir])

  function handleSort(column: SortColumn) {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortBy(column)
    setSortDir('asc')
  }

  function sortIndicator(column: SortColumn): string {
    if (sortBy !== column) return ''
    return sortDir === 'asc' ? ' ↑' : ' ↓'
  }

  return (
    <div className="user-table">
      <header className="user-table__header">
        <h1>Users</h1>
        <p>Filter and sort the team roster.</p>
      </header>

      <div className="user-table__controls">
        <label className="user-table__search">
          <span className="sr-only">Search by name</span>
          <input
            type="search"
            placeholder="Search by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label className="user-table__active">
          <input
            type="checkbox"
            checked={activeOnly}
            onChange={(e) => setActiveOnly(e.target.checked)}
          />
          Active only
        </label>
      </div>

      <div className="user-table__scroll">
        <table>
          <thead>
            <tr>
              <th>
                <button type="button" onClick={() => handleSort('name')}>
                  Name{sortIndicator('name')}
                </button>
              </th>
              <th>
                <button type="button" onClick={() => handleSort('role')}>
                  Role{sortIndicator('role')}
                </button>
              </th>
              <th>
                <button type="button" onClick={() => handleSort('dept')}>
                  Department{sortIndicator('dept')}
                </button>
              </th>
              <th>
                <button type="button" onClick={() => handleSort('active')}>
                  Status{sortIndicator('active')}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={4} className="user-table__empty">
                  No users match the current filters.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>{highlightMatch(user.name, search)}</td>
                  <td>{user.role}</td>
                  <td>{user.dept}</td>
                  <td>
                    <span className={user.active ? 'status status--active' : 'status status--inactive'}>
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
