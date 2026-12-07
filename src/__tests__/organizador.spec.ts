import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { ErrorApi } from '@/api/cliente'
import * as reportesApi from '@/api/reportes'
import GenerarReporte from '@/components/organizador/GenerarReporte.vue'
import { ErrorSubida, subirImagenDeEvento } from '@/api/almacenamiento'
import { completarDias } from '@/utils/fechas'
import { cambiosEntre, datosDesdeFormulario, validarEvento, type FormularioEvento } from '@/utils/validacionesEvento'
import { rutaInicioPorRol } from '@/utils/navegacion'

const formularioValido = (cambios: Partial<FormularioEvento> = {}): FormularioEvento => ({
  nombre: 'Concierto de marimba',
  descripcion: 'Presentación de la marimba municipal',
  categoria: 'c1',
  direccion: 'Parque central',
  ciudad: 'Ciudad Quesada',
  fecha: '2027-01-15T19:30',
  capacidadMaxima: '120',
  precio: '0',
  ...cambios,
})

const ahora = new Date('2026-12-10T12:00:00')

describe('validación del evento (espejo de eventos.validator.js)', () => {
  it('acepta un formulario válido', () => {
    expect(validarEvento(formularioValido(), ahora)).toEqual({})
  })

  it('marca cada regla con la ruta de campo que usa el backend', () => {
    const errores = validarEvento(
      formularioValido({ nombre: 'ab', descripcion: 'corta', categoria: '', ciudad: 'X', fecha: '2026-12-01T10:00', capacidadMaxima: '1.5', precio: '-1' }),
      ahora,
    )
    expect(Object.keys(errores).sort()).toEqual(
      ['capacidadMaxima', 'categoria', 'descripcion', 'fecha', 'nombre', 'precio', 'ubicacion.ciudad'].sort(),
    )
  })

  it('convierte el formulario al cuerpo del API (fecha local a ISO, números)', () => {
    const datos = datosDesdeFormulario(formularioValido({ precio: '2500.5' }))
    expect(datos).toMatchObject({ capacidadMaxima: 120, precio: 2500.5, ubicacion: { ciudad: 'Ciudad Quesada' } })
    expect(datos.fecha).toBe(new Date('2027-01-15T19:30').toISOString())
  })

  it('al editar solo envía lo que cambió', () => {
    const original = { nombre: 'A', precio: 0, ubicacion: { direccion: 'x', ciudad: 'y' }, imagenClave: null as string | null }
    expect(cambiosEntre(original, { ...original, precio: 3000 })).toEqual({ precio: 3000 })
    expect(cambiosEntre(original, { ...original, ubicacion: { direccion: 'x', ciudad: 'z' } })).toEqual({
      ubicacion: { direccion: 'x', ciudad: 'z' },
    })
    expect(cambiosEntre(original, { ...original })).toEqual({})
  })
})

describe('reservaciones por día', () => {
  it('completa con 0 los días sin datos, en orden y terminando hoy (hora de Costa Rica)', () => {
    const hoy = new Date('2026-12-10T18:00:00Z') // 12:00 en Costa Rica
    const dias = completarDias([{ fecha: '2026-12-09', total: 4 }], 3, hoy)
    expect(dias).toEqual([
      { fecha: '2026-12-08', total: 0 },
      { fecha: '2026-12-09', total: 4 },
      { fecha: '2026-12-10', total: 0 },
    ])
  })

  it('usa la fecha de Costa Rica aunque en UTC ya sea el día siguiente', () => {
    const noche = new Date('2026-12-11T03:00:00Z') // 21:00 del 10 en Costa Rica
    expect(completarDias([], 1, noche)).toEqual([{ fecha: '2026-12-10', total: 0 }])
  })
})

describe('subida de imagen a S3', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('rechaza tipos y tamaños no permitidos sin llamar al API', async () => {
    const fetch_simulado = vi.fn()
    vi.stubGlobal('fetch', fetch_simulado)

    await expect(subirImagenDeEvento(new File(['x'], 'a.gif', { type: 'image/gif' }))).rejects.toBeInstanceOf(ErrorSubida)
    const grande = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' })
    await expect(subirImagenDeEvento(grande)).rejects.toThrow('5 MB')
    expect(fetch_simulado).not.toHaveBeenCalled()
  })

  it('pide la URL firmada, hace PUT con el Content-Type del archivo y devuelve la clave', async () => {
    const fetch_simulado = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ exito: true, datos: { url: 'https://s3/firmada', clave: 'eventos/abc.png', expiraEnSegundos: 300 } })),
      )
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
    vi.stubGlobal('fetch', fetch_simulado)

    const clave = await subirImagenDeEvento(new File(['png'], 'a.png', { type: 'image/png' }))

    expect(clave).toBe('eventos/abc.png')
    expect(JSON.parse(fetch_simulado.mock.calls[0]![1].body)).toEqual({ tipoContenido: 'image/png', tamano: 3 })
    const [url, init] = fetch_simulado.mock.calls[1]!
    expect(url).toBe('https://s3/firmada')
    expect(init.method).toBe('PUT')
    expect(init.headers).toEqual({ 'Content-Type': 'image/png' })
    expect(init.credentials).toBeUndefined()
  })
})

describe('destino tras iniciar sesión', () => {
  it('el organizador va a su panel; el resto al catálogo', () => {
    expect(rutaInicioPorRol('organizador')).toBe('/organizador')
    expect(rutaInicioPorRol('asistente')).toBe('/eventos')
  })
})

describe('reporte de eventos', () => {
  afterEach(() => vi.restoreAllMocks())

  const montarReporte = (props: { organizadorId?: string } = {}) => mount(GenerarReporte, { props })

  it('pide el formato elegido y muestra el enlace de descarga', async () => {
    const generar = vi.spyOn(reportesApi, 'generarReporte').mockResolvedValue({
      url: 'https://s3.prueba/reportes/o1/reporte.csv?firma=x',
      clave: 'reportes/o1/reporte.csv',
      expiraEnSegundos: 900,
      formato: 'csv',
      eventos: 3,
    })
    const envoltorio = montarReporte({ organizadorId: 'o1' })

    await envoltorio.findAll('button').find((b) => b.text() === 'CSV')!.trigger('click')
    await envoltorio.findAll('button').find((b) => b.text() === 'Generar reporte')!.trigger('click')
    await flushPromises()

    expect(generar).toHaveBeenCalledWith({ formato: 'csv', organizadorId: 'o1' })
    expect(envoltorio.text()).toContain('Reporte listo: 3 eventos.')
    const enlace = envoltorio.find('a')
    expect(enlace.attributes('href')).toBe('https://s3.prueba/reportes/o1/reporte.csv?firma=x')
    expect(enlace.text()).toBe('Descargar CSV')
  })

  it('muestra el mensaje del backend si la función de reportes falla (502)', async () => {
    vi.spyOn(reportesApi, 'generarReporte').mockRejectedValue(
      new ErrorApi(502, { codigo: 'SERVICIO_NO_DISPONIBLE', mensaje: 'No se pudo generar el reporte' }),
    )
    const envoltorio = montarReporte()

    await envoltorio.findAll('button').find((b) => b.text() === 'Generar reporte')!.trigger('click')
    await flushPromises()

    expect(envoltorio.find('[role="alert"]').text()).toBe('No se pudo generar el reporte')
    expect(envoltorio.find('a').exists()).toBe(false)
  })
})
