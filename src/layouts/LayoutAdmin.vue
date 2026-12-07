<script setup lang="ts">
const SECCIONES = [
  { etiqueta: 'Panel', ruta: '/admin', exacta: true },
  { etiqueta: 'Usuarios', ruta: '/admin/usuarios' },
  { etiqueta: 'Categorías', ruta: '/admin/categorias' },
  { etiqueta: 'Eventos', ruta: '/admin/eventos' },
  { etiqueta: 'Reservaciones', ruta: '/admin/reservaciones' },
  { etiqueta: 'Opiniones', ruta: '/admin/comentarios' },
]
</script>

<template>
  <div>
    <div class="border-b border-borde bg-superficie">
      <nav class="contenedor flex gap-1 overflow-x-auto py-2" aria-label="Administración">
        <RouterLink
          v-for="seccion in SECCIONES"
          :key="seccion.ruta"
          :to="seccion.ruta"
          class="shrink-0 rounded-control px-3 py-1.5 text-sm text-tenue transition-colors hover:text-tinta"
          :active-class="seccion.exacta ? '' : 'bg-hueso text-tinta'"
          :exact-active-class="'bg-hueso text-tinta'"
        >
          {{ seccion.etiqueta }}
        </RouterLink>
      </nav>
    </div>
    <RouterView />
  </div>
</template>
