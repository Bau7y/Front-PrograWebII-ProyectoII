<script setup lang="ts">
import { ref } from 'vue'
import type { Comentario } from '@/api/tipos'
import { comentarEvento, editarComentario } from '@/api/comentarios'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import SelectorCalificacion from './SelectorCalificacion.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

// Crea una opinión nueva o, si recibe `comentario`, edita la existente
const props = defineProps<{ eventoId: string; comentario?: Comentario }>()
const emit = defineEmits<{ guardado: [comentario: Comentario]; cancelar: [] }>()

const MAXIMO_TEXTO = 1000

const calificacion = ref(props.comentario?.calificacion ?? 0)
const texto = ref(props.comentario?.texto ?? '')
const errores = ref<Record<string, string>>({})
const error_general = ref('')
const enviando = ref(false)

const enviar = async () => {
  error_general.value = ''
  errores.value = calificacion.value ? {} : { calificacion: 'Elige una calificación de 1 a 5' }
  if (errores.value.calificacion) return

  const datos = { calificacion: calificacion.value, texto: texto.value.trim() || undefined }
  enviando.value = true
  try {
    const guardado = props.comentario
      ? await editarComentario(props.comentario.id, { ...datos, texto: texto.value.trim() })
      : await comentarEvento(props.eventoId, datos)
    emit('guardado', guardado)
    if (!props.comentario) {
      calificacion.value = 0
      texto.value = ''
    }
  } catch (error) {
    errores.value = erroresPorCampo(error)
    // 403 (no reservó), 409 (ya comentó / aún no ocurre / cancelado): el backend explica el motivo
    error_general.value = Object.keys(errores.value).length ? '' : mensajeDeError(error)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <form class="flex flex-col gap-4" novalidate @submit.prevent="enviar">
    <AvisoMensaje v-if="error_general" tipo="error">{{ error_general }}</AvisoMensaje>
    <SelectorCalificacion v-model="calificacion" :error="errores.calificacion" />
    <div class="flex flex-col gap-1.5">
      <label :for="`texto-${eventoId}-${comentario?.id ?? 'nuevo'}`" class="text-sm font-medium text-tinta">
        Comentario <span class="font-normal text-tenue">(opcional)</span>
      </label>
      <textarea
        :id="`texto-${eventoId}-${comentario?.id ?? 'nuevo'}`"
        v-model="texto"
        rows="3"
        :maxlength="MAXIMO_TEXTO"
        class="w-full resize-y rounded-control border bg-superficie px-3 py-2.5 text-tinta outline-none focus:border-tinta focus:ring-1 focus:ring-tinta"
        :class="errores.texto ? 'border-rojo-texto' : 'border-borde'"
      />
      <p class="flex justify-between text-xs" :class="errores.texto ? 'text-rojo-texto' : 'text-tenue'">
        <span>{{ errores.texto }}</span>
        <span class="font-mono">{{ texto.length }}/{{ MAXIMO_TEXTO }}</span>
      </p>
    </div>
    <div class="flex gap-2">
      <BotonBase tipo="submit" :cargando="enviando">{{ comentario ? 'Guardar cambios' : 'Publicar opinión' }}</BotonBase>
      <BotonBase v-if="comentario" variante="fantasma" @click="emit('cancelar')">Cancelar</BotonBase>
    </div>
  </form>
</template>
