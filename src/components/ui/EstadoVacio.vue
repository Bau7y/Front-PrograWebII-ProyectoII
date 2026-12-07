<script setup lang="ts">
defineProps<{ titulo: string; descripcion?: string }>()
</script>

<template>
  <div class="flex flex-col items-start gap-3 rounded-tarjeta border border-dashed border-borde px-6 py-12 sm:items-center sm:text-center">
    <slot name="icono" />
    <h2 class="text-lg font-medium">{{ titulo }}</h2>
    <p v-if="descripcion" class="max-w-md text-sm text-tenue">{{ descripcion }}</p>
    <slot />
  </div>
</template>
