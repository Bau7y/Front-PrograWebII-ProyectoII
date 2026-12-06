<script setup lang="ts">
import type { Paginacion } from '@/api/tipos'

defineProps<{ paginacion: Paginacion }>()
const emit = defineEmits<{ cambiar: [pagina: number] }>()
</script>

<template>
  <nav
    v-if="paginacion.totalPaginas > 1"
    class="flex items-center justify-between gap-4 border-t border-borde pt-4 text-sm"
    aria-label="Paginación"
  >
    <button
      type="button"
      class="rounded-control px-3 py-1.5 hover:bg-hueso disabled:opacity-40"
      :disabled="paginacion.pagina <= 1"
      @click="emit('cambiar', paginacion.pagina - 1)"
    >
      Anterior
    </button>
    <span class="font-mono text-xs text-tenue">
      Página {{ paginacion.pagina }} de {{ paginacion.totalPaginas }} · {{ paginacion.total }} resultados
    </span>
    <button
      type="button"
      class="rounded-control px-3 py-1.5 hover:bg-hueso disabled:opacity-40"
      :disabled="paginacion.pagina >= paginacion.totalPaginas"
      @click="emit('cambiar', paginacion.pagina + 1)"
    >
      Siguiente
    </button>
  </nav>
</template>
