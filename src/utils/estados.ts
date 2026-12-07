import type { EstadoEntrada, EstadoEvento, EstadoReservacion } from '@/api/tipos'
import type { TonoInsignia } from '@/components/ui/InsigniaEstado.vue'

export const ESTADOS_EVENTO: Record<EstadoEvento, { texto: string; tono: TonoInsignia }> = {
  borrador: { texto: 'Borrador', tono: 'amarillo' },
  publicado: { texto: 'Publicado', tono: 'verde' },
  finalizado: { texto: 'Finalizado', tono: 'neutro' },
  cancelado: { texto: 'Cancelado', tono: 'rojo' },
}

export const ESTADOS_RESERVACION: Record<EstadoReservacion, { texto: string; tono: TonoInsignia }> = {
  confirmada: { texto: 'Confirmada', tono: 'verde' },
  cancelada: { texto: 'Cancelada', tono: 'neutro' },
}

export const ESTADOS_ENTRADA: Record<EstadoEntrada, { texto: string; tono: TonoInsignia }> = {
  valida: { texto: 'Válida', tono: 'verde' },
  usada: { texto: 'Usada', tono: 'azul' },
  anulada: { texto: 'Anulada', tono: 'rojo' },
}

// Misma regla que reservaciones.service.js (HORAS_MINIMAS_PARA_CANCELAR = 24)
export const HORAS_MINIMAS_PARA_CANCELAR = 24

export const sePuedeCancelar = (fechaEvento: string, ahora = new Date()) =>
  new Date(fechaEvento).getTime() - ahora.getTime() >= HORAS_MINIMAS_PARA_CANCELAR * 60 * 60 * 1000
