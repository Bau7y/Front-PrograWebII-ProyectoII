<script setup lang="ts">
import BotonBase from '@/components/ui/BotonBase.vue'
</script>

<template>
  <section class="contenedor py-32">
    <p class="font-mono text-sm text-tenue">403</p>
    <h1 class="titulo_editorial mt-2 text-5xl">Esta sección no está disponible para tu rol.</h1>
    <p class="mt-4 max-w-lg text-tenue">Si crees que deberías tener acceso, contacta a un administrador.</p>
    <BotonBase class="mt-8" a="/">Volver al inicio</BotonBase>
  </section>
</template>
