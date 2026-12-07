import { peticion } from './cliente'
import type { Categoria, RespuestaExito } from './tipos'

export const listarCategorias = async () =>
  (await peticion<RespuestaExito<{ categorias: Categoria[] }>>('/categories')).datos.categorias
