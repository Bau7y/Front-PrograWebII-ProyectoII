<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

const props = withDefaults(
  defineProps<{
    variante?: 'primario' | 'secundario' | 'fantasma' | 'peligro'
    tipo?: 'button' | 'submit'
    a?: RouteLocationRaw
    cargando?: boolean
    deshabilitado?: boolean
  }>(),
  { variante: 'primario', tipo: 'button' },
)

const clases_variante = {
  primario: 'bg-tinta text-white hover:bg-tinta-hover',
  secundario: 'border border-borde bg-superficie text-tinta hover:bg-hueso',
  fantasma: 'text-tinta-suave hover:bg-hueso hover:text-tinta',
  peligro: 'bg-rojo-fondo text-rojo-texto hover:bg-rojo-texto hover:text-white',
}

const clases = computed(() => [
  'inline-flex items-center justify-center gap-2 rounded-control px-4 py-2 text-sm font-medium',
  'transition-[background-color,color,transform] duration-200 active:scale-[0.98]',
  'disabled:pointer-events-none disabled:opacity-50',
  clases_variante[props.variante],
])
</script>

<template>
  <RouterLink v-if="a" :to="a" :class="clases">
    <slot />
  </RouterLink>
  <button v-else :type="tipo" :class="clases" :disabled="deshabilitado || cargando" :aria-busy="cargando">
    <span
      v-if="cargando"
      class="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
