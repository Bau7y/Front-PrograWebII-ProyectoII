<script setup lang="ts" generic="T extends string">
// Filtro de una sola opción (Todas / Confirmadas / Canceladas...) como grupo de botones
defineProps<{ opciones: { valor: T; etiqueta: string }[]; etiqueta: string }>()
const valor = defineModel<T>({ required: true })
</script>

<template>
  <div role="group" :aria-label="etiqueta" class="inline-flex flex-wrap gap-1 rounded-control border border-borde bg-superficie p-1">
    <button
      v-for="opcion in opciones"
      :key="opcion.valor"
      type="button"
      class="rounded px-3 py-1.5 text-sm transition-colors"
      :class="valor === opcion.valor ? 'bg-tinta text-white' : 'text-tenue hover:text-tinta'"
      :aria-pressed="valor === opcion.valor"
      @click="valor = opcion.valor"
    >
      {{ opcion.etiqueta }}
    </button>
  </div>
</template>
