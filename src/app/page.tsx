'use client'

import { useCallback, useEffect, useState } from 'react'
import { Store, Users, UserCheck, ShieldCheck } from 'lucide-react'
import type { Usuario } from '@/lib/models/usuario'
import FormularioUsuario from './usuarios/components/FormularioUsuario'
import TablaUsuarios from './usuarios/components/TablaUsuarios'

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string
  value: number
  icon: React.ElementType
  color: string
}) {
  return (
    <div className="bg-card border border-border rounded-2xl px-6 py-5 flex items-center gap-5">
      <div className={`size-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="size-5 text-white" />
      </div>
      <div>
        <p className="text-3xl font-bold tracking-tight leading-none">{value}</p>
        <p className="text-sm text-muted-foreground mt-1.5">{label}</p>
      </div>
    </div>
  )
}

export default function Home() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [editando, setEditando] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    setCargando(true)
    const res = await fetch('/api/usuarios')
    setUsuarios(await res.json())
    setCargando(false)
  }, [])

  useEffect(() => { cargar() }, [cargar])

  function editar(usuario: Usuario) {
    setEditando(usuario)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const total = usuarios.length
  const activos = usuarios.filter((u) => u.activo === 1).length
  const admins = usuarios.filter((u) => u.rol === 'admin').length

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900">

      {/* Top nav */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-8 h-16 flex items-center gap-3">
          <div className="size-9 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0">
            <Store className="size-4.5 text-white" />
          </div>
          <div>
            <span className="text-sm font-semibold">Punto de venta</span>
            <span className="text-muted-foreground mx-2 text-sm">/</span>
            <span className="text-sm text-muted-foreground">Usuarios</span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-8 py-10 space-y-8">

        {/* Page title */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Gestión de usuarios</h1>
          <p className="text-muted-foreground mt-1">Administra los accesos y roles del sistema.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Total usuarios" value={total} icon={Users} color="bg-linear-to-br from-blue-500 to-blue-600" />
          <StatCard label="Activos" value={activos} icon={UserCheck} color="bg-linear-to-br from-emerald-500 to-emerald-600" />
          <StatCard label="Administradores" value={admins} icon={ShieldCheck} color="bg-linear-to-br from-violet-500 to-violet-600" />
        </div>

        {/* Form */}
        <div
          className={`bg-card border rounded-2xl p-8 shadow-sm transition-colors ${
            editando
              ? 'border-amber-300 ring-2 ring-amber-200/50 dark:border-amber-700 dark:ring-amber-800/30'
              : 'border-border'
          }`}
        >
          <FormularioUsuario
            editando={editando}
            onGuardado={() => { setEditando(null); cargar() }}
            onCancelar={() => setEditando(null)}
          />
        </div>

        {/* Table */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          {cargando ? (
            <div className="py-20 text-center text-sm text-muted-foreground">Cargando…</div>
          ) : (
            <TablaUsuarios
              usuarios={usuarios}
              onEditar={editar}
              onEliminado={cargar}
            />
          )}
        </div>

      </div>
    </div>
  )
}
