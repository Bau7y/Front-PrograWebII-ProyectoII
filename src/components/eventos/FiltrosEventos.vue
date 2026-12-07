<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { PhFunnelSimple, PhMagnifyingGlass } from '@phosphor-icons/vue'
import type { Categoria } from '@/api/tipos'
import { ORDENES, hayFiltrosActivos, type FiltrosFormulario } from '@/utils/filtrosEventos'

defineProps<{ categorias: Categoria[] }>()
const filtros = defineModel<FiltrosFormulario>({ required: true })

// Búsqueda y ciudad se escriben letra a letra: se espera una pausa antes de consultar el API
const ESPERA_MS = 400
const busqueda = ref(filtros.value.busqueda)
const ciudad = ref(filtros.value.ciudad)
let temporizador: ReturnType<typeof setTimeout> | undefined
// En móvil los filtros avanzados se pliegan para que los eventos queden a la vista
const filtros_abiertos = ref(false)
const cantidad_activos = () =>
  [filtros.value.categoria, filtros.value.ciudad, filtros.value.desde, filtros.value.hasta].filter(Boolean).length

const aplicar = (cambios: Partial<FiltrosFormulario>) => {
  // Cualquier cambio de filtro vuelve a la página 1
  filtros.value = { ...filtros.value, ...cambios, pagina: 1 }
}

watch([busqueda, ciudad], () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(() => aplicar({ busqueda: busqueda.value, ciudad: ciudad.value }), ESPERA_MS)
})

// Si la URL cambia desde fuera (atrás/adelante), los campos de texto se sincronizan
watch(
  () => [filtros.value.busqueda, filtros.value.ciudad] as const,
  ([nueva_busqueda, nueva_ciudad]) => {
    if (nueva_busqueda !== busqueda.value.trim()) busqueda.value = nueva_busqueda
    if (nueva_ciudad !== ciudad.value.trim()) ciudad.value = nueva_ciudad
  },
)

onBeforeUnmount(() => clearTimeout(temporizador))

const limpiar = () => {
  clearTimeout(temporizador)
  busqueda.value = ''
  ciudad.value = ''
  aplicar({ categoria: '', ciudad: '', desde: '', hasta: '', busqueda: '' })
}

const clase_control =
  'w-full rounded-control border border-borde bg-superficie px-3 py-2 text-sm text-tinta outline-none focus:border-tinta focus:ring-1 focus:ring-tinta'
</script>

<template>
  <form class="flex flex-col gap-4" role="search" aria-label="Filtrar eventos" @submit.prevent>
    <div class="relative">
      <PhMagnifyingGlass :size="18" weight="bold" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tenue" aria-hidden="true" />
      <label for="filtro-busqueda" class="sr-only">Buscar por nombre o descripción</label>
      <input
        id="filtro-busqueda"
        v-model="busqueda"
        type="search"
        maxlength="100"
        placeholder="Buscar por nombre o descripción"
        :class="[clase_control, 'py-2.5 pl-10 text-base']"
      />
    </div>

    <button
      type="button"
      class="inline-flex items-center gap-2 self-start rounded-control border border-borde bg-superficie px-3 py-2 text-sm text-tinta md:hidden"
      :aria-expanded="filtros_abiertos"
      aria-controls="filtros-avanzados"
      @click="filtros_abiertos = !filtros_abiertos"
    >
      <PhFunnelSimple :size="16" weight="bold" aria-hidden="true" />
      Filtros<template v-if="cantidad_activos()"> ({{ cantidad_activos() }})</template>
    </button>

    <div id="filtros-avanzados" class="grid-cols-2 gap-3 md:grid lg:grid-cols-5" :class="filtros_abiertos ? 'grid' : 'hidden'">
      <div class="col-span-2 flex flex-col gap-1 lg:col-span-1">
        <label for="filtro-categoria" class="text-xs font-medium text-tenue">Categoría</label>
        <select
          id="filtro-categoria"
          :value="filtros.categoria"
          :class="clase_control"
          @change="aplicar({ categoria: ($event.target as HTMLSelectElement).value })"
        >
          <option value="">Todas</option>
          <option v-for="categoria in categorias" :key="categoria.id" :value="categoria.id">{{ categoria.nombre }}</option>
        </select>
      </div>
      <div class="col-span-2 flex flex-col gap-1 lg:col-span-1">
        <label for="filtro-ciudad" class="text-xs font-medium text-tenue">Ciudad</label>
        <input id="filtro-ciudad" v-model="ciudad" type="text" maxlength="100" placeholder="Cualquiera" :class="clase_control" />
      </div>
      <div class="flex flex-col gap-1">
        <label for="filtro-desde" class="text-xs font-medium text-tenue">Desde</label>
        <input
          id="filtro-desde"
          type="date"
          :value="filtros.desde"
          :max="filtros.hasta || undefined"
          :class="clase_control"
          @change="aplicar({ desde: ($event.target as HTMLInputElement).value })"
        />
      </div>
      <div class="flex flex-col gap-1">
        <label for="filtro-hasta" class="text-xs font-medium text-tenue">Hasta</label>
        <input
          id="filtro-hasta"
          type="date"
          :value="filtros.hasta"
          :min="filtros.desde || undefined"
          :class="clase_control"
          @change="aplicar({ hasta: ($event.target as HTMLInputElement).value })"
        />
      </div>
      <div class="col-span-2 flex flex-col gap-1 lg:col-span-1">
        <label for="filtro-orden" class="text-xs font-medium text-tenue">Ordenar por</label>
        <select
          id="filtro-orden"
          :value="filtros.orden"
          :class="clase_control"
          @change="aplicar({ orden: ($event.target as HTMLSelectElement).value as FiltrosFormulario['orden'] })"
        >
          <option v-for="orden in ORDENES" :key="orden.valor" :value="orden.valor">{{ orden.etiqueta }}</option>
        </select>
      </div>
    </div>

    <button
      v-if="hayFiltrosActivos(filtros)"
      type="button"
      class="self-start text-sm text-tenue underline-offset-4 hover:text-tinta hover:underline"
      @click="limpiar"
    >
      Limpiar filtros
    </button>
  </form>
</template>
