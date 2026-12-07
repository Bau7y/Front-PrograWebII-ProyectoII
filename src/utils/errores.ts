import { ErrorApi } from '@/api/cliente'
import type { DetalleValidacion } from '@/api/tipos'

const MENSAJE_SIN_CONEXION = 'No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo'

// Mensaje general para mostrar al usuario. Los mensajes del backend ya vienen en español
// y no exponen detalles internos (manejadorErrores.js), así que se muestran tal cual.
export const mensajeDeError = (error: unknown): string => {
  if (error instanceof ErrorApi) return error.message
  return MENSAJE_SIN_CONEXION
}

const esDetalleValidacion = (valor: unknown): valor is DetalleValidacion =>
  typeof valor === 'object' && valor !== null && 'campo' in valor && 'mensaje' in valor

// Convierte los detalles de Zod (SOLICITUD_INVALIDA) en { campo: mensaje } para pintarlos
// junto a cada input. Si un campo trae varios errores, se queda el primero.
export const erroresPorCampo = (error: unknown): Record<string, string> => {
  if (!(error instanceof ErrorApi) || error.codigo !== 'SOLICITUD_INVALIDA' || !Array.isArray(error.detalles)) {
    return {}
  }
  const errores: Record<string, string> = {}
  for (const detalle of error.detalles.filter(esDetalleValidacion)) {
    if (detalle.origen === 'body' && !(detalle.campo in errores)) errores[detalle.campo] = detalle.mensaje
  }
  return errores
}
