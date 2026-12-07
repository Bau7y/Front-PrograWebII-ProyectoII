import { describe, expect, it } from 'vitest'
import { esPocoCupo, formatearPrecio, textoEspacios } from '@/utils/formato'
import {
  EVENTOS_POR_PAGINA,
  consultaApiDesdeFiltros,
  filtrosDesdeQuery,
  hayFiltrosActivos,
  queryDesdeFiltros,
} from '@/utils/filtrosEventos'

// Intl usa espacio duro (U+00A0) como separador de miles en es-CR
const normalizar = (texto: string) => texto.replace(/\s/g, ' ')

describe('formato de precio en colones', () => {
  it('0 se muestra como Gratis', () => {
    expect(formatearPrecio(0)).toBe('Gratis')
  })

  it('enteros sin decimales y fraccionarios con 2', () => {
    expect(normalizar(formatearPrecio(15000))).toBe('₡15 000')
    expect(normalizar(formatearPrecio(2500.5))).toBe('₡2 500,50')
  })
})

describe('cupo', () => {
  it('describe espacios disponibles', () => {
    expect(textoEspacios(0, 100)).toBe('Agotado')
    expect(textoEspacios(100, 100)).toBe('100 espacios')
    expect(textoEspacios(8, 100)).toBe('8 de 100 espacios')
  })

  it('marca poco cupo al 15 % o menos', () => {
    expect(esPocoCupo(15, 100)).toBe(true)
    expect(esPocoCupo(16, 100)).toBe(false)
    expect(esPocoCupo(0, 100)).toBe(false)
  })
})

describe('filtros ↔ URL ↔ API', () => {
  it('ignora valores inválidos de la URL', () => {
    const filtros = filtrosDesdeQuery({ orden: 'precio', pagina: '-3', desde: '20/12/2026' })
    expect(filtros.orden).toBe('date')
    expect(filtros.pagina).toBe(1)
    expect(filtros.desde).toBe('')
  })

  it('ida y vuelta conserva los filtros y omite los predeterminados', () => {
    const query = { categoria: 'c1', ciudad: 'Ciudad Quesada', desde: '2026-12-20', orden: '-price', pagina: '2' }
    expect(queryDesdeFiltros(filtrosDesdeQuery(query))).toEqual(query)
    expect(queryDesdeFiltros(filtrosDesdeQuery({}))).toEqual({})
  })

  it('traduce a los nombres de query del backend', () => {
    const consulta = consultaApiDesdeFiltros(filtrosDesdeQuery({ categoria: 'c1', busqueda: ' jazz ', pagina: '3' }))
    expect(consulta).toMatchObject({ category: 'c1', search: 'jazz', sort: 'date', page: 3, limit: EVENTOS_POR_PAGINA })
    expect(consulta.city).toBeUndefined()
  })

  it('"hasta" incluye todo el día local elegido', () => {
    const consulta = consultaApiDesdeFiltros(filtrosDesdeQuery({ desde: '2026-12-20', hasta: '2026-12-20' }))
    const desde = new Date(consulta.from!)
    const hasta = new Date(consulta.to!)
    expect([desde.getHours(), desde.getMinutes()]).toEqual([0, 0])
    expect([hasta.getHours(), hasta.getMinutes(), hasta.getSeconds()]).toEqual([23, 59, 59])
    expect(hasta.getDate()).toBe(desde.getDate())
  })

  it('detecta filtros activos (el orden no cuenta)', () => {
    expect(hayFiltrosActivos(filtrosDesdeQuery({ orden: '-price' }))).toBe(false)
    expect(hayFiltrosActivos(filtrosDesdeQuery({ ciudad: 'Alajuela' }))).toBe(true)
  })
})
