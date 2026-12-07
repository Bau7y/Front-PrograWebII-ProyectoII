<script setup lang="ts">
import { PhMapPin, PhClock } from '@phosphor-icons/vue'
import type { Evento } from '@/api/tipos'
import { esPocoCupo, formatearFechaCorta, formatearHora, formatearPrecio, textoEspacios } from '@/utils/formato'
import PortadaEvento from './PortadaEvento.vue'

defineProps<{ evento: Evento }>()
</script>

<template>
  <article
    class="group relative flex flex-col overflow-hidden rounded-tarjeta border border-borde bg-superficie transition-shadow duration-200 hover:shadow-[var(--sombra_hover)]"
  >
    <PortadaEvento :fecha="evento.fecha" :categoria="evento.categoria" :imagen-url="evento.imagenUrl" />
    <div class="flex flex-1 flex-col gap-3 p-5">
      <h2 class="text-lg leading-snug font-medium">
        <!-- El enlace cubre toda la tarjeta con ::after, sin anidar elementos interactivos -->
        <RouterLink :to="`/eventos/${evento.id}`" class="after:absolute after:inset-0 group-hover:underline underline-offset-4">
          {{ evento.nombre }}
        </RouterLink>
      </h2>
      <ul class="flex flex-col gap-1.5 text-sm text-tenue">
        <li class="flex items-center gap-2">
          <PhClock :size="16" weight="bold" aria-hidden="true" />
          <span>{{ formatearFechaCorta(evento.fecha) }} · {{ formatearHora(evento.fecha) }}</span>
        </li>
        <li class="flex items-center gap-2">
          <PhMapPin :size="16" weight="bold" aria-hidden="true" />
          <span>{{ evento.ubicacion.ciudad }}</span>
        </li>
      </ul>
      <div class="mt-auto flex items-center justify-between border-t border-borde pt-3 text-sm">
        <span class="font-medium text-tinta">{{ formatearPrecio(evento.precio) }}</span>
        <span
          class="font-mono text-xs"
          :class="esPocoCupo(evento.espaciosDisponibles, evento.capacidadMaxima) || evento.espaciosDisponibles === 0 ? 'text-rojo-texto' : 'text-tenue'"
        >
          {{ textoEspacios(evento.espaciosDisponibles, evento.capacidadMaxima) }}
        </span>
      </div>
    </div>
  </article>
</template>
