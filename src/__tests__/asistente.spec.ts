import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import * as comentariosApi from '@/api/comentarios'
import { ErrorApi } from '@/api/cliente'
import type { Comentario, RespuestaPaginada } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { sePuedeCancelar } from '@/utils/estados'
import FormularioComentario from '@/components/eventos/FormularioComentario.vue'

const HORA = 60 * 60 * 1000

describe('regla de cancelación (24 h, igual que el backend)', () => {
  const ahora = new Date('2026-12-10T12:00:00Z')

  it('permite cancelar con 24 h o más de anticipación', () => {
    expect(sePuedeCancelar(new Date(ahora.getTime() + 24 * HORA).toISOString(), ahora)).toBe(true)
    expect(sePuedeCancelar(new Date(ahora.getTime() + 72 * HORA).toISOString(), ahora)).toBe(true)
  })

  it('no permite cancelar con menos de 24 h', () => {
    expect(sePuedeCancelar(new Date(ahora.getTime() + 23 * HORA).toISOString(), ahora)).toBe(false)
  })
})

describe('useListaPaginada', () => {
  const respuesta = (pagina: number): RespuestaPaginada<number> => ({
    exito: true,
    datos: [pagina],
    paginacion: { pagina, limite: 1, total: 3, totalPaginas: 3 },
  })

  it('cambiar el filtro vuelve a la página 1 con una sola consulta', async () => {
    const consultar = vi.fn((_filtro: string, pagina: number) => Promise.resolve(respuesta(pagina)))
    const filtro = ref('todas')
    const lista = useListaPaginada(filtro, consultar)
    await flushPromises()

    lista.pagina.value = 3
    await flushPromises()
    consultar.mockClear()

    filtro.value = 'confirmada'
    await nextTick()
    await flushPromises()

    expect(consultar).toHaveBeenCalledTimes(1)
    expect(consultar).toHaveBeenCalledWith('confirmada', 1)
    expect(lista.elementos.value).toEqual([1])
  })
})

describe('FormularioComentario', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('exige calificación antes de llamar al API', async () => {
    const comentar = vi.spyOn(comentariosApi, 'comentarEvento')
    const envoltorio = mount(FormularioComentario, { props: { eventoId: 'e1' } })

    await envoltorio.find('form').trigger('submit')

    expect(comentar).not.toHaveBeenCalled()
    expect(envoltorio.text()).toContain('Elige una calificación de 1 a 5')
  })

  it('envía calificación y texto recortado; emite el comentario guardado', async () => {
    const guardado = { id: 'k1', calificacion: 4 } as Comentario
    const comentar = vi.spyOn(comentariosApi, 'comentarEvento').mockResolvedValue(guardado)
    const envoltorio = mount(FormularioComentario, { props: { eventoId: 'e1' } })

    await envoltorio.findAll('input[type="radio"]')[3]!.setValue(true)
    await envoltorio.find('textarea').setValue('  Muy buena acústica  ')
    await envoltorio.find('form').trigger('submit')
    await flushPromises()

    expect(comentar).toHaveBeenCalledWith('e1', { calificacion: 4, texto: 'Muy buena acústica' })
    expect(envoltorio.emitted('guardado')?.[0]).toEqual([guardado])
  })

  it('muestra el motivo del backend si no puede opinar', async () => {
    vi.spyOn(comentariosApi, 'comentarEvento').mockRejectedValue(
      new ErrorApi(403, { codigo: 'PROHIBIDO', mensaje: 'Solo quienes reservaron este evento pueden comentarlo' }),
    )
    const envoltorio = mount(FormularioComentario, { props: { eventoId: 'e1' } })

    await envoltorio.findAll('input[type="radio"]')[4]!.setValue(true)
    await envoltorio.find('form').trigger('submit')
    await flushPromises()

    expect(envoltorio.find('[role="alert"]').text()).toBe('Solo quienes reservaron este evento pueden comentarlo')
  })
})
