import { createHash } from 'crypto'

export type Rol = 'admin' | 'supervisor' | 'cajero'

export const ROLES: readonly Rol[] = ['admin', 'supervisor', 'cajero'] as const

export const PERMISOS: Record<Rol, string[]> = {
  admin: ['crear', 'leer', 'actualizar', 'eliminar'],
  supervisor: ['leer', 'actualizar'],
  cajero: ['leer'],
}

export interface Usuario {
  id: string
  nombre: string
  email: string
  contrasena: string
  rol: Rol
  activo: number // 0 | 1 (SQLite boolean)
  creado_en: string
}

export function encriptarContrasena(contrasena: string): string {
  return createHash('sha256').update(contrasena).digest('hex')
}
