import type { AuditDocument } from '@/shared/api'

export const userRoles = {
  ReaderRole: 'reader',
  WriterRole: 'writer',
  AdmineRole: 'admine',
} as const

export type UserRole = (typeof userRoles)[keyof typeof userRoles]

export interface User extends AuditDocument {
  login: string
  role: UserRole
}
