import type { User } from './auth'

export interface Project {
  id: string
  name: string
  description: string
  owner_id: string
  member_count?: number
  created_at: string
  updated_at: string
  members?: User[]
}

export interface ProjectFormData {
  name: string
  description: string
}
