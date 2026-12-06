<script setup lang="ts">
export type TonoInsignia = 'neutro' | 'verde' | 'azul' | 'amarillo' | 'rojo'

withDefaults(defineProps<{ tono?: TonoInsignia }>(), { tono: 'neutro' })

const clases_tono: Record<TonoInsignia, string> = {
  neutro: 'bg-hueso text-tenue',
  verde: 'bg-verde-fondo text-verde-texto',
  azul: 'bg-azul-fondo text-azul-texto',
  amarillo: 'bg-amarillo-fondo text-amarillo-texto',
  rojo: 'bg-rojo-fondo text-rojo-texto',
}
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-[0.05em] uppercase"
    :class="clases_tono[tono]"
  >
    <slot />
  </span>
</template>
