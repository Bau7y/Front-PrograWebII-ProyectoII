import { peticion } from './cliente'
import type { Evento, RespuestaExito, RespuestaPaginada } from './tipos'

export type OrdenEventos = 'date' | '-date' | 'price' | '-price' | 'name' | '-name'

// Nombres en inglés porque así los espera la query del backend (eventos.validator.js)
export interface FiltrosEventos {
  category?: string
  city?: string
  from?: string
  to?: string
  search?: string
  sort?: OrdenEventos
  page?: number
  limit?: number
}

// Solo devuelve eventos publicados y futuros (construirFiltroPublico en el backend)
export const listarEventos = (filtros: FiltrosEventos) =>
  peticion<RespuestaPaginada<Evento>>('/events', { consulta: { ...filtros } })

// Con sesión, el dueño o un administrador también ven borradores
export const obtenerEvento = async (id: string) =>
  (await peticion<RespuestaExito<{ evento: Evento }>>(`/events/${encodeURIComponent(id)}`)).datos.evento
