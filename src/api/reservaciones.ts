import { peticion } from './cliente'
import type { EstadoReservacion, Reservacion, RespuestaExito, RespuestaPaginada } from './tipos'

export interface ReservacionCreada {
  reservacion: Reservacion
  // Solo id y código; el QR se pide con GET /tickets/:id
  entrada: { id: string; codigo: string }
}

// Cualquier rol con sesión puede reservar. El backend responde 409 con el motivo exacto:
// ya reservaste, sin cupo, el evento ya ocurrió o no está disponible.
export const reservar = async (eventoId: string) =>
  (await peticion<RespuestaExito<ReservacionCreada>>('/reservations', { metodo: 'POST', cuerpo: { evento: eventoId } }))
    .datos

export const listarMisReservaciones = (filtros: { status?: EstadoReservacion; page?: number; limit?: number }) =>
  peticion<RespuestaPaginada<Reservacion>>('/reservations', { consulta: { ...filtros } })

// Cancelar anula la entrada asociada. Solo hasta 24 h antes del evento (si no, 409)
export const cancelarReservacion = async (id: string) =>
  (await peticion<RespuestaExito<{ reservacion: Reservacion }>>(`/reservations/${encodeURIComponent(id)}/cancel`, {
    metodo: 'POST',
  })).datos.reservacion
