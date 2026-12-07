import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { RouteLocationNormalized } from 'vue-router'
import * as authApi from '@/api/auth'
import type { Sesion } from '@/api/tipos'
import { useSesionStore } from '@/stores/sesion'
import { resolverAcceso } from '@/router'
import { enlacesParaRol } from '@/utils/navegacion'

const sesion_organizador: Sesion = {
  tokenAcceso: 'token',
  usuario: {
    id: '1',
    nombre: 'Organizador de prueba',
    email: 'org@prueba.cr',
    rol: 'organizador',
    estado: 'activo',
    correoVerificado: true,
    creadoEn: '2026-12-01T00:00:00.000Z',
  },
}

const destino = (meta: RouteLocationNormalized['meta']) => ({ meta, fullPath: '/x' }) as RouteLocationNormalized

beforeEach(() => {
  setActivePinia(createPinia())
  vi.restoreAllMocks()
})

describe('store de sesión', () => {
  it('varias renovaciones simultáneas hacen una sola llamada a /auth/renew', async () => {
    const renovar = vi.spyOn(authApi, 'renovarSesion').mockResolvedValue(sesion_organizador)
    const sesion = useSesionStore()

    const resultados = await Promise.all([sesion.renovar(), sesion.renovar(), sesion.renovar()])

    expect(renovar).toHaveBeenCalledTimes(1)
    expect(resultados).toEqual([true, true, true])
    expect(sesion.rol).toBe('organizador')
  })

  it('si la renovación falla queda sin sesión', async () => {
    vi.spyOn(authApi, 'renovarSesion').mockRejectedValue(new Error('401'))
    const sesion = useSesionStore()
    sesion.establecer(sesion_organizador)

    expect(await sesion.renovar()).toBe(false)
    expect(sesion.autenticado).toBe(false)
  })

  it('cerrar limpia la sesión aunque el backend falle', async () => {
    vi.spyOn(authApi, 'cerrarSesion').mockRejectedValue(new Error('red'))
    const sesion = useSesionStore()
    sesion.establecer(sesion_organizador)

    await sesion.cerrar().catch(() => {})

    expect(sesion.autenticado).toBe(false)
  })
})

describe('guards de rutas', () => {
  it('sin sesión, una ruta protegida redirige a login conservando el destino', () => {
    const sesion = useSesionStore()
    expect(resolverAcceso(destino({ requiere_sesion: true }), sesion)).toEqual({
      name: 'login',
      query: { redirigir: '/x' },
    })
  })

  it('con rol incorrecto redirige a no-autorizado', () => {
    const sesion = useSesionStore()
    sesion.establecer(sesion_organizador)
    expect(resolverAcceso(destino({ roles: ['administrador'] }), sesion)).toEqual({ name: 'no-autorizado' })
  })

  it('con rol correcto permite el acceso', () => {
    const sesion = useSesionStore()
    sesion.establecer(sesion_organizador)
    expect(resolverAcceso(destino({ roles: ['organizador', 'administrador'] }), sesion)).toBe(true)
  })

  it('una ruta solo para invitados redirige al inicio si hay sesión', () => {
    const sesion = useSesionStore()
    sesion.establecer(sesion_organizador)
    expect(resolverAcceso(destino({ solo_invitados: true }), sesion)).toEqual({ name: 'inicio' })
  })
})

describe('navegación por rol', () => {
  it('sin sesión solo muestra enlaces públicos', () => {
    expect(enlacesParaRol(null).map((e) => e.ruta)).toEqual(['/eventos'])
  })

  it('el administrador ve la entrada a administración (las secciones son pestañas internas)', () => {
    expect(enlacesParaRol('administrador').map((e) => e.ruta)).toContain('/admin')
  })
})
