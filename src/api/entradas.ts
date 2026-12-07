import { peticion } from './cliente'
import type { Entrada, EstadoEntrada, RespuestaExito, RespuestaPaginada } from './tipos'

export const listarMisEntradas = (filtros: { status?: EstadoEntrada; page?: number; limit?: number }) =>
  peticion<RespuestaPaginada<Entrada>>('/tickets', { consulta: { ...filtros } })

// Incluye `qr` (data URL PNG) solo si la entrada sigue válida
export const obtenerEntrada = async (id: string) =>
  (await peticion<RespuestaExito<{ entrada: Entrada }>>(`/tickets/${encodeURIComponent(id)}`)).datos.entrada

// `contenidoQr` es el texto completo leído del QR (`<codigo>.<firma>`), no `entrada.codigo`.
// Respuestas: 400 QR inválido/firma alterada, 404 no existe, 403 evento de otro organizador,
// 409 ya usada, anulada o evento no activo.
export const validarEntrada = async (contenidoQr: string) =>
  (await peticion<RespuestaExito<{ entrada: Entrada }>>('/tickets/validate', { metodo: 'POST', cuerpo: { codigo: contenidoQr } }))
    .datos.entrada
