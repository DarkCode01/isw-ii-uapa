import { z } from 'zod'
import { ROLES } from '../models/usuario'

export const usuarioSchema = z.object({
  nombre: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede superar 100 caracteres'),
  email: z.string().email('El correo electrónico no es válido'),
  contrasena: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .regex(/\d/, 'La contraseña debe contener al menos un número'),
  rol: z.enum(ROLES as unknown as [Rol, ...Rol[]]),
})

export const usuarioUpdateSchema = z.object({
  nombre: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  contrasena: z.string().min(8).regex(/\d/).optional(),
  rol: z.enum(ROLES as unknown as [Rol, ...Rol[]]).optional(),
  activo: z.boolean().optional(),
})

export type UsuarioInput = z.infer<typeof usuarioSchema>
export type UsuarioUpdateInput = z.infer<typeof usuarioUpdateSchema>

type Rol = 'admin' | 'supervisor' | 'cajero'
