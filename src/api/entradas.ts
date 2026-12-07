import { peticion } from './cliente'
import type { Entrada, EstadoEntrada, RespuestaExito, RespuestaPaginada } from './tipos'

export const listarMisEntradas = (filtros: { status?: EstadoEntrada; page?: number; limit?: number }) =>
  peticion<RespuestaPaginada<Entrada>>('/tickets', { consulta: { ...filtros } })

// Incluye `qr` (data URL PNG) solo si la entrada sigue válida
export const obtenerEntrada = async (id: string) =>
  (await peticion<RespuestaExito<{ entrada: Entrada }>>(`/tickets/${encodeURIComponent(id)}`)).datos.entrada
