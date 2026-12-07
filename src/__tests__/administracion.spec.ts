import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import type { RouteLocationNormalized } from 'vue-router'
import { router, resolverAcceso } from '@/router'
import { useSesionStore } from '@/stores/sesion'
import { useBusquedaDiferida } from '@/composables/useBusquedaDiferida'
import { rutaInicioPorRol } from '@/utils/navegacion'

describe('rutas de administración', () => {
  it('cada pestaña hereda la restricción al rol administrador', () => {
    for (const ruta of ['/admin', '/admin/usuarios', '/admin/categorias', '/admin/eventos', '/admin/reservaciones', '/admin/comentarios']) {
      expect(router.resolve(ruta).meta.roles).toEqual(['administrador'])
    }
  })

  it('un organizador no entra a administración', () => {
    setActivePinia(createPinia())
    const sesion = useSesionStore()
    sesion.establecer({
      tokenAcceso: 't',
      usuario: { id: '1', nombre: 'Org', email: 'o@c.cr', rol: 'organizador', estado: 'activo', correoVerificado: true, creadoEn: '' },
    })
    expect(resolverAcceso(router.resolve('/admin/usuarios') as unknown as RouteLocationNormalized, sesion)).toEqual({ name: 'no-autorizado' })
  })

  it('el administrador va a /admin tras iniciar sesión', () => {
    expect(rutaInicioPorRol('administrador')).toBe('/admin')
  })
})

describe('useBusquedaDiferida', () => {
  afterEach(() => vi.useRealTimers())

  it('solo aplica el texto (recortado) después de la pausa', async () => {
    vi.useFakeTimers()
    let busqueda!: ReturnType<typeof useBusquedaDiferida>
    mount({ template: '<div />', setup: () => ((busqueda = useBusquedaDiferida('', 400)), {}) })

    busqueda.texto.value = 'mar'
    await nextTick()
    vi.advanceTimersByTime(200)
    busqueda.texto.value = ' maría '
    await nextTick()
    vi.advanceTimersByTime(399)
    expect(busqueda.aplicado.value).toBe('')

    vi.advanceTimersByTime(1)
    expect(busqueda.aplicado.value).toBe('maría')
  })
})
