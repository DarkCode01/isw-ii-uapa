import { NextRequest } from 'next/server'
import { usuarioRepository } from '@/lib/repositories/usuarioRepository'
import { usuarioSchema } from '@/lib/validations/usuarioSchema'
import { encriptarContrasena } from '@/lib/models/usuario'

export async function GET() {
  const usuarios = usuarioRepository.findAll()
  return Response.json(usuarios)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const result = usuarioSchema.safeParse(body)

  if (!result.success) {
    return Response.json(
      { errors: result.error.flatten().fieldErrors },
      { status: 422 }
    )
  }

  const existe = usuarioRepository.findByEmail(result.data.email)
  if (existe) {
    return Response.json({ errors: { email: ['Este correo ya está registrado'] } }, { status: 409 })
  }

  const usuario = usuarioRepository.create({
    nombre: result.data.nombre,
    email: result.data.email,
    contrasena: encriptarContrasena(result.data.contrasena),
    rol: result.data.rol,
    activo: 1,
  })

  return Response.json(usuario, { status: 201 })
}
