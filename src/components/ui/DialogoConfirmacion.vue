<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import BotonBase from './BotonBase.vue'

// <dialog> nativo: atrapa el foco, cierra con Esc y bloquea el fondo sin librerías
const props = withDefaults(
  defineProps<{
    abierto: boolean
    titulo: string
    confirmar?: string
    cancelar?: string
    peligroso?: boolean
    cargando?: boolean
  }>(),
  { confirmar: 'Confirmar', cancelar: 'Volver', peligroso: false, cargando: false },
)
const emit = defineEmits<{ confirmar: []; cerrar: [] }>()

const dialogo = ref<HTMLDialogElement>()
const id_titulo = useId()

watch(
  () => props.abierto,
  (abierto) => {
    if (!dialogo.value) return
    if (abierto && !dialogo.value.open) dialogo.value.showModal()
    if (!abierto && dialogo.value.open) dialogo.value.close()
  },
  { flush: 'post' },
)
</script>

<template>
  <dialog
    ref="dialogo"
    class="m-auto w-[min(28rem,calc(100%-2.5rem))] rounded-tarjeta border border-borde bg-superficie p-0 text-tinta-suave backdrop:bg-tinta/30 overscroll-contain"
    :aria-labelledby="id_titulo"
    @close="emit('cerrar')"
  >
    <div class="flex flex-col gap-4 p-6">
      <h2 :id="id_titulo" class="text-lg font-medium text-tinta">{{ titulo }}</h2>
      <div class="text-sm"><slot /></div>
      <div class="mt-2 flex justify-end gap-2">
        <BotonBase variante="secundario" :deshabilitado="cargando" @click="emit('cerrar')">{{ cancelar }}</BotonBase>
        <BotonBase :variante="peligroso ? 'peligro' : 'primario'" :cargando="cargando" @click="emit('confirmar')">
          {{ confirmar }}
        </BotonBase>
      </div>
    </div>
  </dialog>
</template>
