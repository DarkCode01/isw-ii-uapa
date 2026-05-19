import { NextRequest } from 'next/server'
import { usuarioRepository } from '@/lib/repositories/usuarioRepository'
import { usuarioUpdateSchema } from '@/lib/validations/usuarioSchema'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const usuario = usuarioRepository.findById(id)
  if (!usuario) return Response.json({ error: 'Usuario no encontrado' }, { status: 404 })
  return Response.json(usuario)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const usuario = usuarioRepository.findById(id)
  if (!usuario) return Response.json({ error: 'Usuario no encontrado' }, { status: 404 })

  const body = await request.json()
  const result = usuarioUpdateSchema.safeParse(body)
  if (!result.success) {
    return Response.json({ errors: result.error.flatten().fieldErrors }, { status: 422 })
  }

  const { activo, ...resto } = result.data
  const actualizado = usuarioRepository.update(id, {
    ...resto,
    ...(activo !== undefined ? { activo: activo ? 1 : 0 } : {}),
  })
  return Response.json(actualizado)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const eliminado = usuarioRepository.delete(id)
  if (!eliminado) return Response.json({ error: 'Usuario no encontrado' }, { status: 404 })
  return new Response(null, { status: 204 })
}
