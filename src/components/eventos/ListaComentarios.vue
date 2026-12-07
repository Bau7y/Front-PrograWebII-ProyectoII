<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { PhStar } from '@phosphor-icons/vue'
import { listarComentariosDeEvento } from '@/api/comentarios'
import type { Comentario, Paginacion, ResumenComentarios } from '@/api/tipos'
import { mensajeDeError } from '@/utils/errores'
import { formatearFechaCorta } from '@/utils/formato'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

const props = defineProps<{ eventoId: string }>()

const comentarios = ref<Comentario[]>([])
const resumen = ref<ResumenComentarios>({ promedio: null, total: 0 })
const paginacion = ref<Paginacion | null>(null)
const cargando = ref(false)
const error = ref('')

// "Ver más" agrega la página siguiente debajo de las ya cargadas
const cargar = async (pagina: number) => {
  cargando.value = true
  error.value = ''
  try {
    const respuesta = await listarComentariosDeEvento(props.eventoId, pagina)
    comentarios.value = pagina === 1 ? respuesta.datos : [...comentarios.value, ...respuesta.datos]
    paginacion.value = respuesta.paginacion
    if (respuesta.resumen) resumen.value = respuesta.resumen
  } catch (e) {
    error.value = mensajeDeError(e)
  } finally {
    cargando.value = false
  }
}

onMounted(() => cargar(1))

defineExpose({ recargar: () => cargar(1) })
</script>

<template>
  <section aria-labelledby="titulo-comentarios" class="flex flex-col gap-6">
    <header class="flex flex-wrap items-end justify-between gap-4 border-b border-borde pb-4">
      <h2 id="titulo-comentarios" class="titulo_editorial text-3xl">Opiniones</h2>
      <p v-if="resumen.total" class="flex items-center gap-2 text-sm text-tenue">
        <PhStar :size="16" weight="fill" class="text-amarillo-texto" aria-hidden="true" />
        <span>
          <strong class="font-medium text-tinta">{{ resumen.promedio?.toLocaleString('es-CR') }}</strong> de 5 ·
          {{ resumen.total }} {{ resumen.total === 1 ? 'opinión' : 'opiniones' }}
        </span>
      </p>
    </header>

    <AvisoMensaje v-if="error" tipo="error">{{ error }}</AvisoMensaje>

    <p v-else-if="!cargando && !comentarios.length" class="text-sm text-tenue">
      Aún no hay opiniones. Las personas que asistieron pueden calificar el evento cuando termine.
    </p>

    <ul class="flex flex-col">
      <li v-for="comentario in comentarios" :key="comentario.id" class="flex flex-col gap-2 border-b border-borde py-5">
        <div class="flex items-center justify-between gap-4">
          <span class="font-medium text-tinta">{{ comentario.autor.nombre }}</span>
          <span class="font-mono text-xs text-tenue">{{ formatearFechaCorta(comentario.creadoEn) }}</span>
        </div>
        <div class="flex gap-0.5" role="img" :aria-label="`${comentario.calificacion} de 5 estrellas`">
          <PhStar
            v-for="n in 5"
            :key="n"
            :size="14"
            :weight="n <= comentario.calificacion ? 'fill' : 'bold'"
            :class="n <= comentario.calificacion ? 'text-amarillo-texto' : 'text-borde'"
          />
        </div>
        <p v-if="comentario.texto" class="text-tinta-suave">{{ comentario.texto }}</p>
      </li>
    </ul>

    <BotonBase
      v-if="paginacion && paginacion.pagina < paginacion.totalPaginas"
      variante="secundario"
      class="self-start"
      :cargando="cargando"
      @click="cargar(paginacion.pagina + 1)"
    >
      Ver más opiniones
    </BotonBase>
  </section>
</template>
