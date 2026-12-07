<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ porcentaje: number; etiqueta: string }>()
const acotado = computed(() => Math.min(100, Math.max(0, props.porcentaje)))
</script>

<template>
  <div
    class="h-1.5 w-full overflow-hidden rounded-full bg-hueso"
    role="progressbar"
    :aria-valuenow="Math.round(acotado)"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="etiqueta"
  >
    <div class="h-full rounded-full bg-tinta transition-[width] duration-500" :style="{ width: `${acotado}%` }" />
  </div>
</template>
