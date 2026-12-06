<script setup lang="ts">
withDefaults(defineProps<{ tipo?: 'error' | 'exito' | 'info' }>(), { tipo: 'info' })

const clases_tipo = {
  error: 'border-rojo-fondo bg-rojo-fondo text-rojo-texto',
  exito: 'border-verde-fondo bg-verde-fondo text-verde-texto',
  info: 'border-borde bg-hueso text-tinta-suave',
}
</script>

<template>
  <p
    class="rounded-control border px-4 py-3 text-sm"
    :class="clases_tipo[tipo]"
    :role="tipo === 'error' ? 'alert' : 'status'"
  >
    <slot />
  </p>
</template>
