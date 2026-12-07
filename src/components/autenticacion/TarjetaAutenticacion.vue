<script setup lang="ts">
defineProps<{ titulo: string; descripcion?: string }>()
</script>

<template>
  <section class="contenedor flex justify-center py-16 sm:py-24">
    <div class="w-full max-w-md">
      <h1 class="titulo_editorial text-4xl sm:text-5xl">{{ titulo }}</h1>
      <p v-if="descripcion" class="mt-3 text-tenue">{{ descripcion }}</p>
      <div class="mt-8 rounded-tarjeta border border-borde bg-superficie p-6 sm:p-8">
        <slot />
      </div>
      <div v-if="$slots.pie" class="mt-6 text-center text-sm text-tenue">
        <slot name="pie" />
      </div>
    </div>
  </section>
</template>
