<script setup lang="ts">
import { ref } from 'vue'
import { PhTicket } from '@phosphor-icons/vue'
import { listarMisEntradas } from '@/api/entradas'
import type { EstadoEntrada } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { ESTADOS_ENTRADA } from '@/utils/estados'
import { formatearFechaCorta, formatearHora } from '@/utils/formato'
import SelectorSegmentado from '@/components/ui/SelectorSegmentado.vue'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

type Filtro = 'todas' | EstadoEntrada
const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'valida', etiqueta: 'Válidas' },
  { valor: 'usada', etiqueta: 'Usadas' },
  { valor: 'anulada', etiqueta: 'Anuladas' },
]

const filtro = ref<Filtro>('valida')
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (estado, page) =>
  listarMisEntradas({ status: estado === 'todas' ? undefined : estado, page, limit: 12 }),
)
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Mis entradas</h1>
      <p class="text-tenue">Presenta el código QR en la entrada del evento. Cada entrada se valida una sola vez.</p>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <SelectorSegmentado v-model="filtro" :opciones="FILTROS" etiqueta="Filtrar por estado" class="self-start" />

      <div v-if="cargando" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        <div v-for="n in 3" :key="n" class="h-40 animate-pulse rounded-tarjeta bg-hueso" />
      </div>

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio v-else-if="!elementos.length" titulo="No hay entradas en esta lista" descripcion="Cada reservación confirmada genera una entrada con su código QR.">
        <template #icono><PhTicket :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
        <BotonBase a="/eventos">Explorar eventos</BotonBase>
      </EstadoVacio>

      <template v-else>
        <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="entrada in elementos" :key="entrada.id">
            <RouterLink
              :to="`/mis-entradas/${entrada.id}`"
              class="flex h-full flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-5 transition-shadow duration-200 hover:shadow-[var(--sombra_hover)]"
            >
              <div class="flex items-center justify-between">
                <InsigniaEstado :tono="ESTADOS_ENTRADA[entrada.estado].tono">{{ ESTADOS_ENTRADA[entrada.estado].texto }}</InsigniaEstado>
                <span class="font-mono text-xs text-tenue">{{ entrada.codigo.slice(0, 8) }}…</span>
              </div>
              <h2 class="text-lg leading-snug font-medium text-tinta">{{ entrada.evento.nombre }}</h2>
              <p class="mt-auto border-t border-dashed border-borde pt-3 text-sm text-tenue">
                {{ formatearFechaCorta(entrada.evento.fecha) }} · {{ formatearHora(entrada.evento.fecha) }} · {{ entrada.evento.ubicacion.ciudad }}
              </p>
            </RouterLink>
          </li>
        </ul>
        <PaginadorLista v-if="paginacion" :paginacion="paginacion" @cambiar="pagina = $event" />
      </template>
    </div>
  </section>
</template>
