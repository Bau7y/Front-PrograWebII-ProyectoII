import { ref, watch, type Ref } from 'vue'
import type { Paginacion, RespuestaPaginada } from '@/api/tipos'
import { mensajeDeError } from '@/utils/errores'

// Estado común de las listas del usuario (reservaciones, entradas...): carga, error, página y filtro.
// Al cambiar el filtro vuelve a la página 1; se descartan respuestas viejas si el usuario cambia rápido.
export const useListaPaginada = <T, F>(
  filtro: Ref<F>,
  consultar: (filtro: F, pagina: number) => Promise<RespuestaPaginada<T>>,
) => {
  const elementos = ref<T[]>([]) as Ref<T[]>
  const paginacion = ref<Paginacion | null>(null)
  const pagina = ref(1)
  const cargando = ref(true)
  const error = ref('')
  let consulta_actual = 0

  const cargar = async () => {
    const numero = ++consulta_actual
    cargando.value = true
    error.value = ''
    try {
      const respuesta = await consultar(filtro.value, pagina.value)
      if (numero !== consulta_actual) return
      elementos.value = respuesta.datos
      paginacion.value = respuesta.paginacion
    } catch (e) {
      if (numero === consulta_actual) error.value = mensajeDeError(e)
    } finally {
      if (numero === consulta_actual) cargando.value = false
    }
  }

  watch(filtro, () => {
    // Si ya estaba en la página 1, el watch de `pagina` no se dispara: se carga aquí
    if (pagina.value === 1) cargar()
    else pagina.value = 1
  })
  watch(pagina, cargar)
  cargar()

  return { elementos, paginacion, pagina, cargando, error, cargar }
}
