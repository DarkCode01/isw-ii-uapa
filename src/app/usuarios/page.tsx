'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Usuario } from '@/lib/models/usuario'
import FormularioUsuario from './components/FormularioUsuario'
import TablaUsuarios from './components/TablaUsuarios'

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [editando, setEditando] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)

  const cargar = useCallback(async () => {
    setCargando(true)
    const res = await fetch('/api/usuarios')
    const data = await res.json()
    setUsuarios(data)
    setCargando(false)
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  function editar(usuario: Usuario) {
    setEditando(usuario)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de usuarios</h1>
          <p className="text-sm text-gray-500 mt-1">Punto de venta — administra roles y accesos</p>
        </div>

        <FormularioUsuario
          editando={editando}
          onGuardado={() => {
            setEditando(null)
            cargar()
          }}
          onCancelar={() => setEditando(null)}
        />

        {cargando ? (
          <div className="py-16 text-center text-gray-400 text-sm">Cargando usuarios…</div>
        ) : (
          <TablaUsuarios
            usuarios={usuarios}
            onEditar={editar}
            onEliminado={cargar}
          />
        )}
      </div>
    </main>
  )
}
