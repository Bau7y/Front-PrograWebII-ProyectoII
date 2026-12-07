// Conversión entre ISO (UTC, lo que guarda el backend) y el valor de <input type="datetime-local">,
// que no tiene zona: se interpreta en la hora local del navegador.

const dosDigitos = (n: number) => String(n).padStart(2, '0')

export const aValorFechaHoraLocal = (iso: string): string => {
  const fecha = new Date(iso)
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}T${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`
}

export const desdeValorFechaHoraLocal = (valor: string): string => new Date(valor).toISOString()

// El backend agrupa las reservaciones por día en hora de Costa Rica y solo devuelve los días con datos.
// Para la gráfica se completan los últimos `dias` días con 0.
const ZONA_HORARIA = 'America/Costa_Rica'
const DIA_MS = 24 * 60 * 60 * 1000
// en-CA formatea como YYYY-MM-DD, igual que $dateToString '%Y-%m-%d' del backend
const formato_dia = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_HORARIA, year: 'numeric', month: '2-digit', day: '2-digit' })

export const completarDias = (
  datos: { fecha: string; total: number }[],
  dias = 30,
  ahora = new Date(),
): { fecha: string; total: number }[] => {
  const totales = new Map(datos.map((d) => [d.fecha, d.total]))
  return Array.from({ length: dias }, (_, indice) => {
    // Costa Rica no tiene horario de verano: restar 24 h siempre cambia exactamente un día
    const fecha = formato_dia.format(new Date(ahora.getTime() - (dias - 1 - indice) * DIA_MS))
    return { fecha, total: totales.get(fecha) ?? 0 }
  })
}
