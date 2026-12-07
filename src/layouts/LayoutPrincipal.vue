<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PhList, PhX } from '@phosphor-icons/vue'
import { useSesionStore } from '@/stores/sesion'
import { enlacesParaRol } from '@/utils/navegacion'
import BotonBase from '@/components/ui/BotonBase.vue'
import ReenviarVerificacion from '@/components/autenticacion/ReenviarVerificacion.vue'

const sesion = useSesionStore()
const ruta = useRoute()
const router = useRouter()

const menu_abierto = ref(false)
const enlaces = computed(() => enlacesParaRol(sesion.rol))

watch(() => ruta.fullPath, () => (menu_abierto.value = false))

// En una SPA el navegador no mueve el foco al cambiar de página. Se lleva al <main> cuando cambia
// la ruta (no la query: los filtros no deben robar el foco del campo que se está escribiendo).
const contenido = ref<HTMLElement>()
watch(
  () => ruta.path,
  async (_nueva, anterior) => {
    if (!anterior) return
    await nextTick()
    contenido.value?.focus({ preventScroll: true })
  },
)

const salir = async () => {
  await sesion.cerrar()
  await router.push({ name: 'inicio' })
}
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#contenido"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-tinta focus:px-3 focus:py-2 focus:text-white"
    >
      Saltar al contenido
    </a>

    <header class="sticky top-0 z-40 border-b border-borde bg-lienzo/85 backdrop-blur">
      <div class="contenedor flex h-16 items-center justify-between gap-6">
        <RouterLink to="/" class="font-serif text-2xl text-tinta" style="letter-spacing: -0.02em">EventHub</RouterLink>

        <nav class="hidden items-center gap-1 lg:flex" aria-label="Principal">
          <RouterLink
            v-for="enlace in enlaces"
            :key="enlace.ruta"
            :to="enlace.ruta"
            class="rounded-control px-3 py-1.5 text-sm whitespace-nowrap text-tenue transition-colors hover:text-tinta"
            active-class="text-tinta bg-hueso"
          >
            {{ enlace.etiqueta }}
          </RouterLink>
        </nav>

        <div class="hidden min-w-0 items-center gap-2 lg:flex">
          <template v-if="sesion.autenticado && sesion.usuario">
            <span class="max-w-48 truncate text-sm text-tenue" :title="sesion.usuario.nombre">{{ sesion.usuario.nombre }}</span>
            <BotonBase class="whitespace-nowrap" variante="secundario" @click="salir">Cerrar sesión</BotonBase>
          </template>
          <template v-else>
            <BotonBase variante="fantasma" a="/login">Iniciar sesión</BotonBase>
            <BotonBase a="/registro">Crear cuenta</BotonBase>
          </template>
        </div>

        <button
          type="button"
          class="rounded-control p-2 text-tinta hover:bg-hueso lg:hidden"
          :aria-expanded="menu_abierto"
          aria-controls="menu-movil"
          :aria-label="menu_abierto ? 'Cerrar menú' : 'Abrir menú'"
          @click="menu_abierto = !menu_abierto"
        >
          <PhX v-if="menu_abierto" :size="22" weight="bold" aria-hidden="true" />
          <PhList v-else :size="22" weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div v-if="menu_abierto" id="menu-movil" class="border-t border-borde bg-lienzo lg:hidden">
        <nav class="contenedor flex flex-col gap-1 py-4" aria-label="Principal móvil">
          <RouterLink
            v-for="enlace in enlaces"
            :key="enlace.ruta"
            :to="enlace.ruta"
            class="rounded-control px-3 py-2 text-tinta-suave hover:bg-hueso"
          >
            {{ enlace.etiqueta }}
          </RouterLink>
          <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-borde pt-4">
            <template v-if="sesion.autenticado && sesion.usuario">
              <span class="mr-auto min-w-0 truncate text-sm text-tenue">{{ sesion.usuario.nombre }}</span>
              <BotonBase variante="secundario" @click="salir">Cerrar sesión</BotonBase>
            </template>
            <template v-else>
              <BotonBase variante="secundario" a="/login">Iniciar sesión</BotonBase>
              <BotonBase a="/registro">Crear cuenta</BotonBase>
            </template>
          </div>
        </nav>
      </div>
    </header>

    <div
      v-if="sesion.usuario && !sesion.usuario.correoVerificado"
      class="border-b border-amarillo-fondo bg-amarillo-fondo text-amarillo-texto"
    >
      <div class="contenedor flex flex-col gap-1 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between">
        <span>Tu correo {{ sesion.usuario.email }} aún no está verificado.</span>
        <ReenviarVerificacion :email="sesion.usuario.email" />
      </div>
    </div>

    <main id="contenido" ref="contenido" tabindex="-1" class="flex-1 outline-none">
      <RouterView />
    </main>

    <footer class="border-t border-borde">
      <div class="contenedor flex flex-col gap-2 py-8 text-sm text-tenue sm:flex-row sm:justify-between">
        <span>EventHub · Proyecto final Programación Web II</span>
        <span class="font-mono text-xs">UTN Sede San Carlos</span>
      </div>
    </footer>
  </div>
</template>
