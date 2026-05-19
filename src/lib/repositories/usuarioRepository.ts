import Database from 'better-sqlite3'
import path from 'path'
import { encriptarContrasena, Usuario } from '../models/usuario'

const DB_PATH = path.join(process.cwd(), 'data', 'punto-venta.db')

function getDb() {
  const fs = require('fs')
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

  const db = new Database(DB_PATH)
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      contrasena TEXT NOT NULL,
      rol TEXT NOT NULL CHECK(rol IN ('admin','supervisor','cajero')),
      activo INTEGER NOT NULL DEFAULT 1,
      creado_en TEXT NOT NULL
    )
  `)
  return db
}

export const usuarioRepository = {
  findAll(): Usuario[] {
    const db = getDb()
    return db.prepare('SELECT * FROM usuarios ORDER BY creado_en DESC').all() as Usuario[]
  },

  findById(id: string): Usuario | undefined {
    const db = getDb()
    return db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id) as Usuario | undefined
  },

  findByEmail(email: string): Usuario | undefined {
    const db = getDb()
    return db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email) as Usuario | undefined
  },

  create(data: Omit<Usuario, 'id' | 'creado_en'>): Usuario {
    const db = getDb()
    const id = crypto.randomUUID()
    const creado_en = new Date().toISOString()
    db.prepare(
      'INSERT INTO usuarios (id, nombre, email, contrasena, rol, activo, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, data.nombre, data.email, data.contrasena, data.rol, data.activo ?? 1, creado_en)
    return db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id) as Usuario
  },

  update(id: string, data: Partial<Omit<Usuario, 'id' | 'creado_en'>>): Usuario | null {
    const db = getDb()
    const existing = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id) as Usuario | undefined
    if (!existing) return null

    const nombre = data.nombre ?? existing.nombre
    const email = data.email ?? existing.email
    const contrasena = data.contrasena ? encriptarContrasena(data.contrasena) : existing.contrasena
    const rol = data.rol ?? existing.rol
    const activo = data.activo !== undefined ? (data.activo ? 1 : 0) : existing.activo

    db.prepare(
      'UPDATE usuarios SET nombre = ?, email = ?, contrasena = ?, rol = ?, activo = ? WHERE id = ?'
    ).run(nombre, email, contrasena, rol, activo, id)

    return db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id) as Usuario
  },

  delete(id: string): boolean {
    const db = getDb()
    const result = db.prepare('DELETE FROM usuarios WHERE id = ?').run(id)
    return result.changes > 0
  },
}
