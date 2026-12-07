import type { LocationQuery } from 'vue-router'
import type { FiltrosEventos, OrdenEventos } from '@/api/eventos'

// Estado de los filtros tal como lo edita el usuario (fechas como "YYYY-MM-DD" del <input type="date">)
export interface FiltrosFormulario {
  categoria: string
  ciudad: string
  desde: string
  hasta: string
  busqueda: string
  orden: OrdenEventos
  pagina: number
}

export const ORDENES: { valor: OrdenEventos; etiqueta: string }[] = [
  { valor: 'date', etiqueta: 'Fecha más próxima' },
  { valor: '-date', etiqueta: 'Fecha más lejana' },
  { valor: 'price', etiqueta: 'Precio menor' },
  { valor: '-price', etiqueta: 'Precio mayor' },
  { valor: 'name', etiqueta: 'Nombre A–Z' },
  { valor: '-name', etiqueta: 'Nombre Z–A' },
]

export const EVENTOS_POR_PAGINA = 12
const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/

const texto = (valor: LocationQuery[string]) => (typeof valor === 'string' ? valor : '')

// La URL es la fuente de verdad: así una búsqueda se puede compartir o recargar sin perder los filtros
export const filtrosDesdeQuery = (query: LocationQuery): FiltrosFormulario => {
  const orden = texto(query.orden) as OrdenEventos
  const pagina = Number.parseInt(texto(query.pagina), 10)
  return {
    categoria: texto(query.categoria),
    ciudad: texto(query.ciudad),
    desde: PATRON_FECHA.test(texto(query.desde)) ? texto(query.desde) : '',
    hasta: PATRON_FECHA.test(texto(query.hasta)) ? texto(query.hasta) : '',
    busqueda: texto(query.busqueda),
    orden: ORDENES.some((o) => o.valor === orden) ? orden : 'date',
    pagina: Number.isInteger(pagina) && pagina > 0 ? pagina : 1,
  }
}

// Solo se escriben en la URL los filtros con valor distinto al predeterminado
export const queryDesdeFiltros = (filtros: FiltrosFormulario): Record<string, string> => {
  const query: Record<string, string> = {}
  if (filtros.categoria) query.categoria = filtros.categoria
  if (filtros.ciudad.trim()) query.ciudad = filtros.ciudad.trim()
  if (filtros.desde) query.desde = filtros.desde
  if (filtros.hasta) query.hasta = filtros.hasta
  if (filtros.busqueda.trim()) query.busqueda = filtros.busqueda.trim()
  if (filtros.orden !== 'date') query.orden = filtros.orden
  if (filtros.pagina > 1) query.pagina = String(filtros.pagina)
  return query
}

// "YYYY-MM-DD" del input es un día local: desde = 00:00 y hasta = 23:59:59.999 de ese día.
// Si se enviara la fecha sola, el backend la tomaría como medianoche UTC y "hasta" excluiría ese día.
const inicioDelDia = (fecha: string) => new Date(`${fecha}T00:00:00`).toISOString()
const finDelDia = (fecha: string) => new Date(`${fecha}T23:59:59.999`).toISOString()

export const consultaApiDesdeFiltros = (filtros: FiltrosFormulario): FiltrosEventos => ({
  category: filtros.categoria || undefined,
  city: filtros.ciudad.trim() || undefined,
  from: filtros.desde ? inicioDelDia(filtros.desde) : undefined,
  to: filtros.hasta ? finDelDia(filtros.hasta) : undefined,
  search: filtros.busqueda.trim() || undefined,
  sort: filtros.orden,
  page: filtros.pagina,
  limit: EVENTOS_POR_PAGINA,
})

export const hayFiltrosActivos = (filtros: FiltrosFormulario) =>
  Boolean(filtros.categoria || filtros.ciudad.trim() || filtros.desde || filtros.hasta || filtros.busqueda.trim())
