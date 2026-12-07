import { peticion } from './cliente'
import type { FiltrosEventos } from './eventos'
import type {
  ComentarioParaModeracion,
  EstadoEvento,
  EstadoReservacion,
  Evento,
  ReservacionParaAdministrador,
  RespuestaPaginada,
} from './tipos'

// Listados globales del administrador (/api/admin). `event`, `user` y `organizer` son ids de Mongo

export const listarEventosAdmin = (filtros: FiltrosEventos & { status?: EstadoEvento; organizer?: string }) =>
  peticion<RespuestaPaginada<Evento>>('/admin/events', { consulta: { ...filtros } })

export const listarReservacionesAdmin = (filtros: {
  status?: EstadoReservacion
  event?: string
  user?: string
  page?: number
  limit?: number
}) => peticion<RespuestaPaginada<ReservacionParaAdministrador>>('/admin/reservations', { consulta: { ...filtros } })

export const listarComentariosAdmin = (filtros: { event?: string; user?: string; page?: number; limit?: number }) =>
  peticion<RespuestaPaginada<ComentarioParaModeracion>>('/admin/comments', { consulta: { ...filtros } })
