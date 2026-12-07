<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PhCalendarX } from '@phosphor-icons/vue'
import { listarEventos } from '@/api/eventos'
import { listarCategorias } from '@/api/categorias'
import type { Categoria, Evento, Paginacion } from '@/api/tipos'
import { mensajeDeError } from '@/utils/errores'
import {
  EVENTOS_POR_PAGINA,
  consultaApiDesdeFiltros,
  filtrosDesdeQuery,
  hayFiltrosActivos,
  queryDesdeFiltros,
  type FiltrosFormulario,
} from '@/utils/filtrosEventos'
import FiltrosEventos from '@/components/eventos/FiltrosEventos.vue'
import TarjetaEvento from '@/components/eventos/TarjetaEvento.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

const ruta = useRoute()
const router = useRouter()

const eventos = ref<Evento[]>([])
const paginacion = ref<Paginacion | null>(null)
const categorias = ref<Categoria[]>([])
const cargando = ref(true)
const lento = ref(false)
const error = ref('')

// Los filtros viven en la URL; este computed los lee y escribe desde ahí
const filtros = computed<FiltrosFormulario>({
  get: () => filtrosDesdeQuery(ruta.query),
  set: (nuevos) => router.replace({ query: queryDesdeFiltros(nuevos) }),
})

let consulta_actual = 0

const cargar = async () => {
  // Si el usuario cambia filtros rápido, solo se pinta la última respuesta
  const numero = ++consulta_actual
  cargando.value = true
  error.value = ''
  // Render gratuito puede tardar en despertar: se avisa si la espera se alarga
  const aviso_lento = setTimeout(() => (lento.value = true), 4000)
  try {
    const respuesta = await listarEventos(consultaApiDesdeFiltros(filtros.value))
    if (numero !== consulta_actual) return
    eventos.value = respuesta.datos
    paginacion.value = respuesta.paginacion
  } catch (e) {
    if (numero !== consulta_actual) return
    error.value = mensajeDeError(e)
  } finally {
    clearTimeout(aviso_lento)
    if (numero === consulta_actual) {
      cargando.value = false
      lento.value = false
    }
  }
}

watch(() => ruta.query, cargar, { immediate: true })

onMounted(async () => {
  try {
    categorias.value = await listarCategorias()
  } catch {
    // Sin categorías el filtro queda en "Todas"; el listado sigue funcionando
  }
})

const cambiarPagina = (pagina: number) => {
  router.push({ query: queryDesdeFiltros({ ...filtros.value, pagina }) })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl sm:text-6xl">Eventos</h1>
      <p class="max-w-xl text-tenue">Eventos publicados con fecha próxima. Filtra por categoría, ciudad o rango de fechas.</p>
    </header>

    <FiltrosEventos v-model="filtros" :categorias="categorias" class="mt-10" />

    <div class="mt-8 flex items-center justify-between text-sm text-tenue" aria-live="polite">
      <span v-if="cargando && lento">El servidor está despertando, puede tardar unos segundos…</span>
      <span v-else-if="cargando">Cargando eventos…</span>
      <span v-else-if="paginacion">{{ paginacion.total }} {{ paginacion.total === 1 ? 'evento' : 'eventos' }}</span>
    </div>

    <ul v-if="cargando" class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      <li v-for="n in 6" :key="n" class="overflow-hidden rounded-tarjeta border border-borde bg-superficie">
        <div class="aspect-[16/10] animate-pulse bg-hueso" />
        <div class="flex flex-col gap-3 p-5">
          <div class="h-5 w-3/4 animate-pulse rounded bg-hueso" />
          <div class="h-4 w-1/2 animate-pulse rounded bg-hueso" />
          <div class="h-4 w-1/3 animate-pulse rounded bg-hueso" />
        </div>
      </li>
    </ul>

    <div v-else-if="error" class="mt-4 flex flex-col items-start gap-4">
      <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
      <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
    </div>

    <EstadoVacio
      v-else-if="!eventos.length"
      class="mt-4"
      :titulo="hayFiltrosActivos(filtros) ? 'Ningún evento coincide con los filtros' : 'Todavía no hay eventos publicados'"
      :descripcion="hayFiltrosActivos(filtros) ? 'Prueba con otra ciudad, categoría o un rango de fechas más amplio.' : 'Vuelve pronto: los organizadores publican eventos nuevos con frecuencia.'"
    >
      <template #icono><PhCalendarX :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
    </EstadoVacio>

    <template v-else>
      <ul class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="evento in eventos" :key="evento.id" class="flex">
          <TarjetaEvento :evento="evento" class="w-full" />
        </li>
      </ul>
      <PaginadorLista
        v-if="paginacion && paginacion.total > EVENTOS_POR_PAGINA"
        class="mt-10"
        :paginacion="paginacion"
        @cambiar="cambiarPagina"
      />
    </template>
  </section>
</template>
