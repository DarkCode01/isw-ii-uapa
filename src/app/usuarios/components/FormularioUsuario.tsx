'use client'

import { useState } from 'react'
import { UserPlus, PenLine, KeyRound } from 'lucide-react'
import { ROLES, PERMISOS, type Rol, type Usuario } from '@/lib/models/usuario'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  editando: Usuario | null
  onGuardado: () => void
  onCancelar: () => void
}

interface Errores {
  nombre?: string[]
  email?: string[]
  contrasena?: string[]
  rol?: string[]
  general?: string
}

const PERMISO_COLOR: Record<string, string> = {
  crear:      'bg-emerald-500 text-white',
  leer:       'bg-blue-500 text-white',
  actualizar: 'bg-amber-500 text-white',
  eliminar:   'bg-red-500 text-white',
}

const vacío = { nombre: '', email: '', contrasena: '', rol: 'cajero' as Rol }

export default function FormularioUsuario({ editando, onGuardado, onCancelar }: Props) {
  const [form, setForm] = useState(
    editando
      ? { nombre: editando.nombre, email: editando.email, contrasena: '', rol: editando.rol }
      : vacío
  )
  const [errores, setErrores] = useState<Errores>({})
  const [cargando, setCargando] = useState(false)

  function campo(key: keyof typeof form, valor: string) {
    setForm((p) => ({ ...p, [key]: valor }))
    setErrores((p) => ({ ...p, [key]: undefined }))
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setCargando(true)
    setErrores({})

    const body: Record<string, unknown> = { ...form }
    if (editando && !form.contrasena) delete body.contrasena

    const res = await fetch(
      editando ? `/api/usuarios/${editando.id}` : '/api/usuarios',
      {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    ).catch(() => null)

    setCargando(false)
    if (!res) return setErrores({ general: 'Error de conexión' })
    if (res.ok) { setForm(vacío); return onGuardado() }

    const data = await res.json()
    setErrores(data.errors ?? { general: data.error ?? 'Error desconocido' })
  }

  const rolActual = form.rol as Rol
  const Icon = editando ? PenLine : UserPlus

  return (
    <form onSubmit={enviar} className="space-y-7">

      {/* Heading */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${
            editando
              ? 'bg-linear-to-br from-amber-400 to-orange-500'
              : 'bg-linear-to-br from-indigo-500 to-violet-600'
          }`}>
            <Icon className="size-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-semibold leading-none">
              {editando ? 'Editar usuario' : 'Nuevo usuario'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {editando
                ? 'Modifica los campos que necesites.'
                : 'Completa los datos para registrar un usuario.'}
            </p>
          </div>
        </div>
        {editando && (
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/40 px-3 py-1.5 rounded-full border border-amber-200 dark:border-amber-800 shrink-0">
            Modo edición
          </span>
        )}
      </div>

      {errores.general && (
        <p className="text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-xl px-4 py-3">
          {errores.general}
        </p>
      )}

      {/* Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Nombre" error={errores.nombre?.[0]}>
          <Input
            id="nombre"
            value={form.nombre}
            onChange={(e) => campo('nombre', e.target.value)}
            placeholder="Juan Pérez"
            className="h-10 text-sm"
            aria-invalid={!!errores.nombre}
          />
        </Field>

        <Field label="Correo electrónico" error={errores.email?.[0]}>
          <Input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => campo('email', e.target.value)}
            placeholder="juan@ejemplo.com"
            className="h-10 text-sm"
            aria-invalid={!!errores.email}
          />
        </Field>

        <Field
          label={editando ? 'Nueva contraseña' : 'Contraseña'}
          hint={editando ? 'Déjala vacía para no cambiarla' : undefined}
          error={errores.contrasena?.[0]}
          icon={<KeyRound className="size-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />}
        >
          <Input
            id="contrasena"
            type="password"
            value={form.contrasena}
            onChange={(e) => campo('contrasena', e.target.value)}
            placeholder="Mín. 8 chars con un número"
            className="h-10 text-sm pr-9"
            aria-invalid={!!errores.contrasena}
          />
        </Field>

        <Field label="Rol" error={errores.rol?.[0]}>
          <Select value={form.rol} onValueChange={(v) => campo('rol', v as Rol)}>
            <SelectTrigger className="w-full h-10 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((r) => (
                <SelectItem key={r} value={r} className="text-sm">
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      {/* Permisos */}
      <div className="flex items-center gap-3 pt-2 border-t border-border flex-wrap">
        <span className="text-sm text-muted-foreground font-medium shrink-0">Permisos:</span>
        <div className="flex items-center gap-2 flex-wrap">
          {PERMISOS[rolActual].map((p) => (
            <span
              key={p}
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${PERMISO_COLOR[p] ?? 'bg-muted text-muted-foreground'}`}
            >
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <Button type="submit" size="lg" disabled={cargando} className="px-6">
          {cargando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear usuario'}
        </Button>
        {editando && (
          <Button type="button" variant="outline" size="lg" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
      </div>

    </form>
  )
}

function Field({
  label,
  hint,
  error,
  icon,
  children,
}: {
  label: string
  hint?: string
  error?: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <Label className="text-sm font-medium">{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <div className="relative">
        {children}
        {icon}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
