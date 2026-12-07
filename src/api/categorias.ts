import { peticion } from './cliente'
import type { Categoria, RespuestaExito } from './tipos'

export const listarCategorias = async () =>
  (await peticion<RespuestaExito<{ categorias: Categoria[] }>>('/categories')).datos.categorias

export interface DatosCategoria {
  nombre: string
  descripcion?: string
}

// Solo administrador. 409 si el nombre ya existe (sin distinguir mayúsculas ni tildes)
export const crearCategoria = async (datos: DatosCategoria) =>
  (await peticion<RespuestaExito<{ categoria: Categoria }>>('/categories', { metodo: 'POST', cuerpo: datos })).datos.categoria

export const editarCategoria = async (id: string, cambios: Partial<DatosCategoria>) =>
  (await peticion<RespuestaExito<{ categoria: Categoria }>>(`/categories/${encodeURIComponent(id)}`, { metodo: 'PATCH', cuerpo: cambios }))
    .datos.categoria

// 409 si la categoría tiene eventos asociados
export const eliminarCategoria = (id: string) =>
  peticion<RespuestaExito<{ mensaje: string }>>(`/categories/${encodeURIComponent(id)}`, { metodo: 'DELETE' })
