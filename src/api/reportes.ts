import { peticion } from './cliente'
import type { FormatoReporte, ReporteGenerado, RespuestaExito } from './tipos'

// Organizador: reporte de sus propios eventos. Administrador: puede indicar organizadorId
// (sin él, el reporte es de sus propios eventos). Es síncrono: la respuesta llega cuando el archivo ya existe.
export const generarReporte = async (datos: { formato: FormatoReporte; organizadorId?: string }) =>
  (await peticion<RespuestaExito<ReporteGenerado>>('/reports', { metodo: 'POST', cuerpo: datos })).datos
