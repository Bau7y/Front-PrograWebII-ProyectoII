import { peticion } from './cliente'
import type { Comentario, RespuestaPaginada, ResumenComentarios } from './tipos'

export const listarComentariosDeEvento = (eventoId: string, page = 1, limit = 10) =>
  peticion<RespuestaPaginada<Comentario, ResumenComentarios>>(`/events/${encodeURIComponent(eventoId)}/comments`, {
    consulta: { page, limit },
  })
