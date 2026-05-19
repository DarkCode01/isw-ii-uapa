'use client'

import { useState } from 'react'
import { ROLES, type Rol, type Usuario } from '@/lib/models/usuario'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  usuarios: Usuario[]
  onEditar: (usuario: Usuario) => void
  onEliminado: () => void
}

const variantRol: Record<Rol, 'default' | 'secondary' | 'outline'> = {
  admin: 'default',
  supervisor: 'secondary',
  cajero: 'outline',
}

const avatarColor: Record<Rol, string> = {
  admin:      'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  supervisor: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  cajero:     'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
}

function Initials({ nombre, rol }: { nombre: string; rol: Rol }) {
  const parts = nombre.trim().split(' ')
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)
  return (
    <span className={`size-9 rounded-xl flex items-center justify-center text-xs font-bold uppercase shrink-0 select-none ${avatarColor[rol]}`}>
      {letters}
    </span>
  )
}

function StatusDot({ activo }: { activo: number }) {
  return (
    <span className="flex items-center gap-2 text-sm">
      <span className={`size-2 rounded-full ${activo === 1 ? 'bg-emerald-500' : 'bg-muted-foreground/30'}`} />
      <span className={activo === 1 ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-muted-foreground'}>
        {activo === 1 ? 'Activo' : 'Inactivo'}
      </span>
    </span>
  )
}

export default function TablaUsuarios({ usuarios, onEditar, onEliminado }: Props) {
  const [filtro, setFiltro] = useState<Rol | 'todos'>('todos')
  const [toggling, setToggling] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const lista = filtro === 'todos' ? usuarios : usuarios.filter((u) => u.rol === filtro)
  const confirmUsuario = usuarios.find((u) => u.id === confirmId)

  async function eliminar() {
    if (!confirmId) return
    await fetch(`/api/usuarios/${confirmId}`, { method: 'DELETE' })
    setConfirmId(null)
    onEliminado()
  }

  async function toggleActivo(u: Usuario) {
    setToggling(u.id)
    await fetch(`/api/usuarios/${u.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: u.activo === 0 }),
    })
    setToggling(null)
    onEliminado()
  }

  return (
    <>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <p className="text-base font-semibold">Usuarios</p>
          <span className="text-sm text-muted-foreground bg-muted px-2 py-0.5 rounded-lg font-medium">
            {lista.length}
          </span>
        </div>
        <Select value={filtro} onValueChange={(v) => setFiltro(v as Rol | 'todos')}>
          <SelectTrigger size="sm" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los roles</SelectItem>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-b border-border bg-muted/30">
            <TableHead className="text-xs font-semibold pl-6 w-14" />
            <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nombre</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Correo</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rol</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Estado</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Creado</TableHead>
            <TableHead className="text-xs pr-6 w-28" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {lista.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-16">
                No hay usuarios registrados.
              </TableCell>
            </TableRow>
          ) : (
            lista.map((u) => (
              <TableRow key={u.id} className="group h-16">
                <TableCell className="pl-6 pr-2">
                  <Initials nombre={u.nombre} rol={u.rol as Rol} />
                </TableCell>
                <TableCell className="text-sm font-semibold">{u.nombre}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{u.email}</TableCell>
                <TableCell>
                  <Badge variant={variantRol[u.rol as Rol]} className="text-xs font-semibold px-2.5">
                    {u.rol.charAt(0).toUpperCase() + u.rol.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <button
                    onClick={() => toggleActivo(u)}
                    disabled={toggling === u.id}
                    className="cursor-pointer disabled:opacity-50 transition-opacity"
                  >
                    <StatusDot activo={u.activo} />
                  </button>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(u.creado_en).toLocaleDateString('es-MX', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </TableCell>
                <TableCell className="pr-6">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" onClick={() => onEditar(u)}>
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setConfirmId(u.id)}
                    >
                      Eliminar
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Confirm delete dialog */}
      <AlertDialog
        open={confirmId !== null}
        onOpenChange={(open) => { if (!open) setConfirmId(null) }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmUsuario && (
                <>
                  Esto eliminará a{' '}
                  <span className="font-semibold text-foreground">{confirmUsuario.nombre}</span>{' '}
                  permanentemente y no se puede deshacer.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={eliminar}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
