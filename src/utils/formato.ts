// Formatos de presentación en español de Costa Rica.
// El backend guarda el precio como número sin moneda; el equipo definió colones (₡) y 0 = gratis.

const colones = (decimales: number) =>
  new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: 'CRC',
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })
const colones_enteros = colones(0)
const colones_con_decimales = colones(2)

// ₡15 000 · ₡2 500,50 · Gratis
export const formatearPrecio = (precio: number): string => {
  if (precio === 0) return 'Gratis'
  return Number.isInteger(precio) ? colones_enteros.format(precio) : colones_con_decimales.format(precio)
}

const formato_fecha_larga = new Intl.DateTimeFormat('es-CR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const formato_fecha_corta = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short' })
const formato_hora = new Intl.DateTimeFormat('es-CR', { hour: 'numeric', minute: '2-digit' })

// Las fechas llegan en ISO (UTC); se muestran en la zona horaria del navegador
export const formatearFechaLarga = (iso: string) => formato_fecha_larga.format(new Date(iso))
export const formatearFechaCorta = (iso: string) => formato_fecha_corta.format(new Date(iso))
export const formatearHora = (iso: string) => formato_hora.format(new Date(iso))

export const textoEspacios = (disponibles: number, capacidad: number): string => {
  if (disponibles === 0) return 'Agotado'
  if (disponibles === capacidad) return `${capacidad} espacios`
  return `${disponibles} de ${capacidad} espacios`
}

export const esPocoCupo = (disponibles: number, capacidad: number) =>
  disponibles > 0 && disponibles / capacidad <= 0.15
