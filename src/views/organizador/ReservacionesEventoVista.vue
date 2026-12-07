<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { PhArrowLeft, PhUsers } from '@phosphor-icons/vue'
import { listarReservacionesDeEvento, obtenerEvento } from '@/api/eventos'
import type { EstadoReservacion, Evento } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { ESTADOS_RESERVACION } from '@/utils/estados'
import { formatearFechaCorta, formatearFechaLarga, formatearHora } from '@/utils/formato'
import SelectorSegmentado from '@/components/ui/SelectorSegmentado.vue'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

const props = defineProps<{ id: string }>()

type Filtro = 'todas' | EstadoReservacion
const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: 'confirmada', etiqueta: 'Confirmadas' },
  { valor: 'cancelada', etiqueta: 'Canceladas' },
  { valor: 'todas', etiqueta: 'Todas' },
]

const evento = ref<Evento | null>(null)
onMounted(async () => {
  try {
    evento.value = await obtenerEvento(props.id)
  } catch {
    // El encabezado es informativo; si falla, la lista muestra su propio error
  }
})

const filtro = ref<Filtro>('confirmada')
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (estado, page) =>
  listarReservacionesDeEvento(props.id, { status: estado === 'todas' ? undefined : estado, page, limit: 20 }),
)
</script>

<template>
  <section class="contenedor py-10 sm:py-14">
    <RouterLink to="/organizador/eventos" class="inline-flex items-center gap-2 text-sm text-tenue hover:text-tinta">
      <PhArrowLeft :size="16" weight="bold" aria-hidden="true" />
      Mis eventos
    </RouterLink>

    <header class="mt-6 flex flex-col gap-2">
      <p class="text-sm text-tenue">Reservaciones</p>
      <h1 class="titulo_editorial text-4xl sm:text-5xl">{{ evento?.nombre ?? 'Evento' }}</h1>
      <p v-if="evento" class="text-tenue first-letter:uppercase">
        {{ formatearFechaLarga(evento.fecha) }} · {{ formatearHora(evento.fecha) }} ·
        {{ evento.capacidadMaxima - evento.espaciosDisponibles }} de {{ evento.capacidadMaxima }} espacios reservados
      </p>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <SelectorSegmentado v-model="filtro" :opciones="FILTROS" etiqueta="Filtrar por estado" class="self-start" />

      <div v-if="cargando" class="h-64 animate-pulse rounded-tarjeta bg-hueso" aria-busy="true" />

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio v-else-if="!elementos.length" titulo="No hay reservaciones en esta lista">
        <template #icono><PhUsers :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
      </EstadoVacio>

      <template v-else>
        <div class="relative overflow-x-auto rounded-tarjeta border border-borde bg-superficie">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">Asistentes con reservación</caption>
            <thead class="border-b border-borde text-xs text-tenue">
              <tr>
                <th scope="col" class="px-5 py-3 font-medium">Asistente</th>
                <th scope="col" class="hidden px-5 py-3 font-medium sm:table-cell">Correo</th>
                <th scope="col" class="px-5 py-3 font-medium">Estado</th>
                <th scope="col" class="hidden px-5 py-3 font-medium sm:table-cell">Reservó</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-borde">
              <tr v-for="reservacion in elementos" :key="reservacion.id">
                <td class="px-5 py-3 text-tinta">
                  {{ reservacion.asistente.nombre }}
                  <!-- En móvil el correo y la fecha van bajo el nombre: la tabla no necesita desplazarse -->
                  <span class="block text-xs break-all text-tenue sm:hidden">{{ reservacion.asistente.email }}</span>
                  <span class="block font-mono text-xs text-tenue sm:hidden">
                    {{ formatearFechaCorta(reservacion.creadaEn) }} · {{ formatearHora(reservacion.creadaEn) }}
                  </span>
                </td>
                <td class="hidden px-5 py-3 text-tenue sm:table-cell">{{ reservacion.asistente.email }}</td>
                <td class="px-5 py-3">
                  <InsigniaEstado :tono="ESTADOS_RESERVACION[reservacion.estado].tono">
                    {{ ESTADOS_RESERVACION[reservacion.estado].texto }}
                  </InsigniaEstado>
                </td>
                <td class="hidden px-5 py-3 font-mono text-xs text-tenue sm:table-cell">
                  {{ formatearFechaCorta(reservacion.creadaEn) }} · {{ formatearHora(reservacion.creadaEn) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginadorLista v-if="paginacion" :paginacion="paginacion" @cambiar="pagina = $event" />
      </template>
    </div>
  </section>
</template>
