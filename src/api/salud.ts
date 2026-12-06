import { peticion } from './cliente'
import type { RespuestaExito, Salud } from './tipos'

export const consultarSalud = async () =>
  (await peticion<RespuestaExito<Salud>>('/health', { sin_reintento: true })).datos
