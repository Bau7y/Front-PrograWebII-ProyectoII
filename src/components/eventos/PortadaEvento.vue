<script setup lang="ts">
import { computed } from 'vue'

// Portada tipográfica: el backend todavía no expone la imagen del evento (brecha B1 en CONTEXTO.md).
// El tono pastel se deriva de la categoría para que eventos de la misma categoría se reconozcan.
const props = withDefaults(defineProps<{ fecha: string; categoria: { id: string; nombre: string }; grande?: boolean }>(), {
  grande: false,
})

const TONOS = [
  'bg-azul-fondo text-azul-texto',
  'bg-verde-fondo text-verde-texto',
  'bg-amarillo-fondo text-amarillo-texto',
  'bg-rojo-fondo text-rojo-texto',
  'bg-hueso text-tinta-suave',
]

const tono = computed(() => {
  let suma = 0
  for (const caracter of props.categoria.id) suma = (suma + caracter.charCodeAt(0)) % 997
  return TONOS[suma % TONOS.length]
})

const dia = computed(() => new Date(props.fecha).getDate())
const mes = computed(() => new Intl.DateTimeFormat('es-CR', { month: 'long' }).format(new Date(props.fecha)))
</script>

<template>
  <div
    class="relative flex flex-col justify-between overflow-hidden"
    :class="[tono, grande ? 'aspect-[16/7] rounded-tarjeta p-8 sm:p-10' : 'aspect-[16/10] p-5']"
    aria-hidden="true"
  >
    <span class="text-[0.6875rem] font-medium tracking-[0.05em] uppercase opacity-80">{{ categoria.nombre }}</span>
    <div class="flex items-baseline gap-2">
      <span class="font-serif leading-none" :class="grande ? 'text-8xl sm:text-9xl' : 'text-6xl'" style="letter-spacing: -0.04em">
        {{ dia }}
      </span>
      <span class="font-serif first-letter:uppercase" :class="grande ? 'text-3xl' : 'text-xl'">{{ mes }}</span>
    </div>
    <svg class="absolute opacity-[0.12]" :class="grande ? '-right-10 -bottom-16 size-80' : '-right-6 -bottom-6 size-40'" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="48" stroke="currentColor" stroke-width="1.5" />
      <circle cx="50" cy="50" r="30" stroke="currentColor" stroke-width="1.5" />
    </svg>
  </div>
</template>
