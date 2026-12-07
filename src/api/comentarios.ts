import { peticion } from './cliente'
import type { Comentario, RespuestaExito, RespuestaPaginada, ResumenComentarios } from './tipos'

export const listarComentariosDeEvento = (eventoId: string, page = 1, limit = 10) =>
  peticion<RespuestaPaginada<Comentario, ResumenComentarios>>(`/events/${encodeURIComponent(eventoId)}/comments`, {
    consulta: { page, limit },
  })

export interface DatosComentario {
  calificacion: number
  texto?: string
}

// Reglas del backend: evento ya ocurrido, no cancelado, el usuario reservó y un comentario por evento
export const comentarEvento = async (eventoId: string, datos: DatosComentario) =>
  (await peticion<RespuestaExito<{ comentario: Comentario }>>(`/events/${encodeURIComponent(eventoId)}/comments`, {
    metodo: 'POST',
    cuerpo: datos,
  })).datos.comentario

export const editarComentario = async (id: string, cambios: Partial<DatosComentario>) =>
  (await peticion<RespuestaExito<{ comentario: Comentario }>>(`/comments/${encodeURIComponent(id)}`, {
    metodo: 'PATCH',
    cuerpo: cambios,
  })).datos.comentario

export const eliminarComentario = (id: string) =>
  peticion<RespuestaExito<{ mensaje: string }>>(`/comments/${encodeURIComponent(id)}`, { metodo: 'DELETE' })
