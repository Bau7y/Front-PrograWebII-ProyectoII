<script setup lang="ts">
import BotonBase from '@/components/ui/BotonBase.vue'
</script>

<template>
  <section class="contenedor py-32">
    <p class="font-mono text-sm text-tenue">404</p>
    <h1 class="titulo_editorial mt-2 text-5xl">No encontramos esta página.</h1>
    <p class="mt-4 max-w-lg text-tenue">Revisa la dirección o vuelve al inicio para seguir explorando.</p>
    <BotonBase class="mt-8" a="/">Volver al inicio</BotonBase>
  </section>
</template>
