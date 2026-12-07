<script setup lang="ts">
import { onBeforeUnmount, ref, useId } from 'vue'
import { PhImage, PhTrash } from '@phosphor-icons/vue'
import { ErrorSubida, TIPOS_IMAGEN, subirImagenDeEvento } from '@/api/almacenamiento'
import { mensajeDeError } from '@/utils/errores'

// v-model = imagenClave del evento. null = sin imagen.
const clave = defineModel<string | null>({ required: true })
const props = defineProps<{ urlActual?: string | null }>()
const emit = defineEmits<{ subiendo: [estado: boolean] }>()

const id = useId()
const vista_previa = ref<string | null>(props.urlActual ?? null)
const subiendo = ref(false)
const error = ref('')
let url_local: string | null = null

const liberarUrlLocal = () => {
  if (url_local) URL.revokeObjectURL(url_local)
  url_local = null
}

const alElegir = async (evento: Event) => {
  const entrada = evento.target as HTMLInputElement
  const archivo = entrada.files?.[0]
  entrada.value = ''
  if (!archivo) return

  error.value = ''
  subiendo.value = true
  emit('subiendo', true)
  try {
    clave.value = await subirImagenDeEvento(archivo)
    liberarUrlLocal()
    url_local = URL.createObjectURL(archivo)
    vista_previa.value = url_local
  } catch (e) {
    error.value = e instanceof ErrorSubida ? e.message : mensajeDeError(e)
  } finally {
    subiendo.value = false
    emit('subiendo', false)
  }
}

const quitar = () => {
  clave.value = null
  liberarUrlLocal()
  vista_previa.value = null
}

onBeforeUnmount(liberarUrlLocal)
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <span class="text-sm font-medium text-tinta">Imagen <span class="font-normal text-tenue">(opcional)</span></span>

    <div v-if="vista_previa" class="relative overflow-hidden rounded-tarjeta border border-borde">
      <img :src="vista_previa" alt="Vista previa de la imagen del evento" class="aspect-[16/7] w-full object-cover" />
      <div class="absolute right-3 bottom-3 flex gap-2">
        <label
          :for="id"
          class="cursor-pointer rounded-control bg-superficie/90 px-3 py-1.5 text-sm text-tinta backdrop-blur hover:bg-superficie"
        >
          Cambiar
        </label>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-control bg-superficie/90 px-3 py-1.5 text-sm text-rojo-texto backdrop-blur hover:bg-superficie"
          @click="quitar"
        >
          <PhTrash :size="14" weight="bold" aria-hidden="true" />Quitar
        </button>
      </div>
    </div>

    <label
      v-else
      :for="id"
      class="flex aspect-[16/5] cursor-pointer flex-col items-center justify-center gap-2 rounded-tarjeta border border-dashed border-borde bg-superficie text-sm text-tenue transition-colors hover:border-tinta hover:text-tinta has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-tinta"
      :aria-busy="subiendo"
    >
      <PhImage :size="24" weight="bold" aria-hidden="true" />
      <span>{{ subiendo ? 'Subiendo imagen…' : 'Elegir imagen' }}</span>
      <span class="text-xs">JPG, PNG o WebP · máximo 5 MB</span>
    </label>

    <input :id="id" type="file" :accept="TIPOS_IMAGEN.join(',')" class="sr-only" :disabled="subiendo" @change="alElegir" />
    <p v-if="subiendo && vista_previa" class="text-xs text-tenue" role="status">Subiendo imagen…</p>
    <p v-if="error" class="text-xs text-rojo-texto" role="alert">{{ error }}</p>
  </div>
</template>
