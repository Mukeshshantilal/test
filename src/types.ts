export interface User {
  id: number
  name: string
  role: string
  dept: string
  active: boolean
}

export type SortColumn = 'name' | 'role' | 'dept' | 'active'
export type SortDirection = 'asc' | 'desc'
