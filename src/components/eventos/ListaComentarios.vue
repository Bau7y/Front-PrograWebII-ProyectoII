<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { PhStar } from '@phosphor-icons/vue'
import { eliminarComentario, listarComentariosDeEvento } from '@/api/comentarios'
import type { Comentario, Evento, Paginacion, ResumenComentarios } from '@/api/tipos'
import { useSesionStore } from '@/stores/sesion'
import { mensajeDeError } from '@/utils/errores'
import { formatearFechaCorta } from '@/utils/formato'
import FormularioComentario from './FormularioComentario.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import DialogoConfirmacion from '@/components/ui/DialogoConfirmacion.vue'

const props = defineProps<{ evento: Pick<Evento, 'id' | 'fecha' | 'estado'> }>()
const sesion = useSesionStore()

const comentarios = ref<Comentario[]>([])
const resumen = ref<ResumenComentarios>({ promedio: null, total: 0 })
const paginacion = ref<Paginacion | null>(null)
const cargando = ref(false)
const error = ref('')

const editando_id = ref<string | null>(null)
const por_eliminar = ref<Comentario | null>(null)
const eliminando = ref(false)
const error_eliminar = ref('')

// Mismas condiciones visibles que valida el backend; si el usuario no reservó, el backend responde 403
const se_puede_opinar = computed(
  () => sesion.autenticado && props.evento.estado !== 'cancelado' && new Date(props.evento.fecha) <= new Date(),
)
const ya_opino = computed(() => comentarios.value.some((c) => c.autor.id === sesion.usuario?.id))

const esPropio = (comentario: Comentario) => comentario.autor.id === sesion.usuario?.id
const puedeEliminar = (comentario: Comentario) => esPropio(comentario) || sesion.tieneRol('administrador')

// "Ver más" agrega la página siguiente debajo de las ya cargadas
const cargar = async (pagina: number) => {
  cargando.value = true
  error.value = ''
  try {
    const respuesta = await listarComentariosDeEvento(props.evento.id, pagina)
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

// Tras crear, editar o eliminar se recarga la primera página: así el promedio y el total vienen del backend
const alGuardar = () => {
  editando_id.value = null
  cargar(1)
}

const confirmarEliminar = async () => {
  if (!por_eliminar.value) return
  eliminando.value = true
  error_eliminar.value = ''
  try {
    await eliminarComentario(por_eliminar.value.id)
    por_eliminar.value = null
    await cargar(1)
  } catch (e) {
    error_eliminar.value = mensajeDeError(e)
  } finally {
    eliminando.value = false
  }
}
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

    <div v-if="se_puede_opinar && !ya_opino" class="rounded-tarjeta border border-borde bg-superficie p-6">
      <h3 class="mb-4 font-medium text-tinta">¿Asististe? Califica el evento</h3>
      <FormularioComentario :evento-id="evento.id" @guardado="alGuardar" />
    </div>

    <AvisoMensaje v-if="error" tipo="error">{{ error }}</AvisoMensaje>

    <p v-else-if="!cargando && !comentarios.length" class="text-sm text-tenue">
      Aún no hay opiniones. Las personas que asistieron pueden calificar el evento cuando termine.
    </p>

    <ul class="flex flex-col">
      <li v-for="comentario in comentarios" :key="comentario.id" class="flex flex-col gap-2 border-b border-borde py-5">
        <FormularioComentario
          v-if="editando_id === comentario.id"
          :evento-id="evento.id"
          :comentario="comentario"
          @guardado="alGuardar"
          @cancelar="editando_id = null"
        />
        <template v-else>
          <div class="flex items-center justify-between gap-4">
            <span class="font-medium text-tinta">
              {{ comentario.autor.nombre }}
              <span v-if="esPropio(comentario)" class="ml-1 text-xs font-normal text-tenue">(tú)</span>
            </span>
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
          <div v-if="puedeEliminar(comentario)" class="flex gap-3 text-sm">
            <button v-if="esPropio(comentario)" type="button" class="text-tenue hover:text-tinta" @click="editando_id = comentario.id">
              Editar
            </button>
            <button type="button" class="text-tenue hover:text-rojo-texto" @click="por_eliminar = comentario">Eliminar</button>
          </div>
        </template>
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

    <DialogoConfirmacion
      :abierto="por_eliminar !== null"
      titulo="¿Eliminar esta opinión?"
      confirmar="Eliminar"
      peligroso
      :cargando="eliminando"
      @confirmar="confirmarEliminar"
      @cerrar="por_eliminar = null; error_eliminar = ''"
    >
      <p v-if="por_eliminar && !esPropio(por_eliminar)">Vas a eliminar la opinión de {{ por_eliminar.autor.nombre }} como moderación.</p>
      <p v-else>La calificación dejará de contar en el promedio del evento.</p>
      <AvisoMensaje v-if="error_eliminar" class="mt-3" tipo="error">{{ error_eliminar }}</AvisoMensaje>
    </DialogoConfirmacion>
  </section>
</template>
