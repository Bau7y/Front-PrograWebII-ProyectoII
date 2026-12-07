import { peticion } from './cliente'
import type { EstadoEvento, EstadoReservacion, Evento, ReservacionDeEvento, RespuestaExito, RespuestaPaginada } from './tipos'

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

// ── Gestión (organizador dueño o administrador) ──

export interface DatosEvento {
  nombre: string
  descripcion: string
  categoria: string
  ubicacion: { direccion: string; ciudad: string }
  fecha: string
  capacidadMaxima: number
  precio: number
  imagenClave?: string | null
}

export const listarMisEventos = (filtros: { status?: EstadoEvento; sort?: OrdenEventos; page?: number; limit?: number }) =>
  peticion<RespuestaPaginada<Evento>>('/events/mine', { consulta: { ...filtros } })

// Se crea en borrador; hay que publicarlo aparte
export const crearEvento = async (datos: DatosEvento) =>
  (await peticion<RespuestaExito<{ evento: Evento }>>('/events', { metodo: 'POST', cuerpo: datos })).datos.evento

// Solo borrador o publicado. La capacidad no puede bajar de las reservas confirmadas (409)
export const editarEvento = async (id: string, cambios: Partial<DatosEvento>) =>
  (await peticion<RespuestaExito<{ evento: Evento }>>(`/events/${encodeURIComponent(id)}`, { metodo: 'PATCH', cuerpo: cambios }))
    .datos.evento

export const publicarEvento = async (id: string) =>
  (await peticion<RespuestaExito<{ evento: Evento }>>(`/events/${encodeURIComponent(id)}/publish`, { metodo: 'POST' })).datos
    .evento

// Cancela también las reservaciones y anula las entradas del evento
export const cancelarEvento = async (id: string) =>
  (await peticion<RespuestaExito<{ evento: Evento }>>(`/events/${encodeURIComponent(id)}/cancel`, { metodo: 'POST' })).datos
    .evento

export const listarReservacionesDeEvento = (
  id: string,
  filtros: { status?: EstadoReservacion; page?: number; limit?: number },
) => peticion<RespuestaPaginada<ReservacionDeEvento>>(`/events/${encodeURIComponent(id)}/reservations`, { consulta: { ...filtros } })
