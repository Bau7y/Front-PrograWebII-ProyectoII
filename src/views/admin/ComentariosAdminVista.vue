<script setup lang="ts">
import { ref } from 'vue'
import { PhChatCircleText, PhStar } from '@phosphor-icons/vue'
import { listarComentariosAdmin } from '@/api/admin'
import { eliminarComentario } from '@/api/comentarios'
import type { ComentarioParaModeracion } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { mensajeDeError } from '@/utils/errores'
import { formatearFechaCorta } from '@/utils/formato'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import DialogoConfirmacion from '@/components/ui/DialogoConfirmacion.vue'

// Lista completa sin filtros; useListaPaginada pide una fuente de filtro, aquí es fija
const filtro = ref('todos')
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (_f, page) =>
  listarComentariosAdmin({ page, limit: 15 }),
)

const por_eliminar = ref<ComentarioParaModeracion | null>(null)
const eliminando = ref(false)
const error_eliminar = ref('')
const aviso = ref('')

const confirmarEliminar = async () => {
  if (!por_eliminar.value) return
  eliminando.value = true
  error_eliminar.value = ''
  try {
    await eliminarComentario(por_eliminar.value.id)
    aviso.value = `Se eliminó la opinión de ${por_eliminar.value.autor.nombre}.`
    por_eliminar.value = null
    await cargar()
  } catch (e) {
    error_eliminar.value = mensajeDeError(e)
  } finally {
    eliminando.value = false
  }
}
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Opiniones</h1>
      <p class="text-tenue">Elimina opiniones inapropiadas. La calificación deja de contar en el promedio del evento.</p>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <AvisoMensaje v-if="aviso" tipo="exito">{{ aviso }}</AvisoMensaje>

      <div v-if="cargando" class="flex flex-col gap-3" aria-busy="true">
        <div v-for="n in 4" :key="n" class="h-28 animate-pulse rounded-tarjeta bg-hueso" />
      </div>

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio v-else-if="!elementos.length" titulo="Todavía no hay opiniones">
        <template #icono><PhChatCircleText :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
      </EstadoVacio>

      <template v-else>
        <ul class="flex flex-col gap-3">
          <li v-for="comentario in elementos" :key="comentario.id" class="flex flex-col gap-3 rounded-tarjeta border border-borde bg-superficie p-5 sm:flex-row sm:items-start sm:justify-between">
            <div class="flex min-w-0 flex-col gap-1.5">
              <p class="text-sm text-tenue">
                <span class="font-medium text-tinta">{{ comentario.autor.nombre }}</span> en
                <RouterLink :to="`/eventos/${comentario.evento.id}`" class="text-tinta underline-offset-4 hover:underline">{{ comentario.evento.nombre }}</RouterLink>
                · <span class="font-mono text-xs">{{ formatearFechaCorta(comentario.creadoEn) }}</span>
              </p>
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
              <p v-else class="text-sm text-tenue italic">Sin comentario, solo calificación.</p>
            </div>
            <BotonBase variante="fantasma" class="shrink-0" @click="por_eliminar = comentario; error_eliminar = ''; aviso = ''">Eliminar</BotonBase>
          </li>
        </ul>
        <PaginadorLista v-if="paginacion" :paginacion="paginacion" @cambiar="pagina = $event" />
      </template>
    </div>

    <DialogoConfirmacion
      :abierto="por_eliminar !== null"
      titulo="¿Eliminar esta opinión?"
      confirmar="Eliminar"
      peligroso
      :cargando="eliminando"
      @confirmar="confirmarEliminar"
      @cerrar="por_eliminar = null"
    >
      <p v-if="por_eliminar">
        Se eliminará la opinión de <strong class="text-tinta">{{ por_eliminar.autor.nombre }}</strong> sobre
        {{ por_eliminar.evento.nombre }}. No se puede deshacer.
      </p>
      <AvisoMensaje v-if="error_eliminar" class="mt-3" tipo="error">{{ error_eliminar }}</AvisoMensaje>
    </DialogoConfirmacion>
  </section>
</template>
