export type UserRole = 'admin' | 'member'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt?: string
}

export interface AuthResponse {
  success: boolean
  message?: string
  token?: string
  user?: User
  errors?: any[]
}
