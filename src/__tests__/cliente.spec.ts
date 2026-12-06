import { afterEach, describe, expect, it, vi } from 'vitest'
import { configurarSesion, ErrorApi, peticion } from '@/api/cliente'

const respuestaJson = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json' } })

afterEach(() => {
  vi.unstubAllGlobals()
  configurarSesion({ obtenerToken: () => null, renovar: async () => false })
})

describe('cliente HTTP', () => {
  it('envía el token Bearer, credentials include y omite parámetros vacíos', async () => {
    const fetch_simulado = vi.fn().mockResolvedValue(respuestaJson(200, { exito: true, datos: [] }))
    vi.stubGlobal('fetch', fetch_simulado)
    configurarSesion({ obtenerToken: () => 'abc', renovar: async () => false })

    await peticion('/events', { consulta: { page: 2, city: '', search: undefined } })

    const [url, init] = fetch_simulado.mock.calls[0]
    expect(url).toBe('/api/events?page=2')
    expect(init.credentials).toBe('include')
    expect(init.headers.Authorization).toBe('Bearer abc')
  })

  it('ante un 401 renueva la sesión una vez y repite la petición', async () => {
    const fetch_simulado = vi
      .fn()
      .mockResolvedValueOnce(respuestaJson(401, { exito: false, error: { codigo: 'NO_AUTENTICADO', mensaje: 'x' } }))
      .mockResolvedValueOnce(respuestaJson(200, { exito: true, datos: { ok: 1 } }))
    vi.stubGlobal('fetch', fetch_simulado)
    const renovar = vi.fn().mockResolvedValue(true)
    configurarSesion({ obtenerToken: () => 't', renovar })

    const resultado = await peticion<{ datos: { ok: number } }>('/auth/me')

    expect(renovar).toHaveBeenCalledTimes(1)
    expect(fetch_simulado).toHaveBeenCalledTimes(2)
    expect(resultado.datos.ok).toBe(1)
  })

  it('no intenta renovar en rutas marcadas sin_reintento', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(respuestaJson(401, { exito: false, error: { codigo: 'NO_AUTENTICADO', mensaje: 'x' } })),
    )
    const renovar = vi.fn()
    configurarSesion({ obtenerToken: () => null, renovar })

    await expect(peticion('/auth/login', { metodo: 'POST', sin_reintento: true })).rejects.toBeInstanceOf(ErrorApi)
    expect(renovar).not.toHaveBeenCalled()
  })

  it('convierte la respuesta de error del backend en ErrorApi', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        respuestaJson(409, { exito: false, error: { codigo: 'CONFLICTO', mensaje: 'Ya tienes una reservación' } }),
      ),
    )

    const error = await peticion<never>('/reservations', { metodo: 'POST', cuerpo: {} }).catch((e: ErrorApi) => e)

    expect(error).toBeInstanceOf(ErrorApi)
    expect(error.estado).toBe(409)
    expect(error.codigo).toBe('CONFLICTO')
    expect(error.message).toBe('Ya tienes una reservación')
  })

  it('usa un mensaje genérico si la respuesta no es JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Bad Gateway', { status: 502 })))

    const error = await peticion<never>('/health').catch((e: ErrorApi) => e)

    expect(error.codigo).toBe('SIN_RESPUESTA_VALIDA')
  })
})
