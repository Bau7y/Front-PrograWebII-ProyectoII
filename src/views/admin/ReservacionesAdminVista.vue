<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PhTicket, PhX } from '@phosphor-icons/vue'
import { listarReservacionesAdmin } from '@/api/admin'
import type { EstadoReservacion } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { ESTADOS_RESERVACION } from '@/utils/estados'
import { formatearFechaCorta, formatearHora } from '@/utils/formato'
import SelectorSegmentado from '@/components/ui/SelectorSegmentado.vue'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

const ruta = useRoute()
const router = useRouter()
const texto = (valor: unknown) => (typeof valor === 'string' ? valor : '')

// ?usuario=<id>&nombre=<nombre> llega desde la página de usuarios
const usuario = computed(() => texto(ruta.query.usuario))
const nombre_usuario = computed(() => texto(ruta.query.nombre))

type Filtro = 'todas' | EstadoReservacion
const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'confirmada', etiqueta: 'Confirmadas' },
  { valor: 'cancelada', etiqueta: 'Canceladas' },
]
const estado = ref<Filtro>('todas')

const filtro = computed(() => ({ estado: estado.value, usuario: usuario.value }))
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (f, page) =>
  listarReservacionesAdmin({ status: f.estado === 'todas' ? undefined : f.estado, user: f.usuario || undefined, page, limit: 20 }),
)

const quitarUsuario = () => router.replace({ query: {} })
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Reservaciones</h1>
      <p class="text-tenue">Todas las reservaciones de la plataforma.</p>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <SelectorSegmentado v-model="estado" :opciones="FILTROS" etiqueta="Filtrar por estado" class="self-start" />

      <p v-if="usuario" class="flex items-center gap-2 text-sm text-tenue">
        Reservaciones de <strong class="font-medium text-tinta">{{ nombre_usuario || 'el usuario seleccionado' }}</strong>
        <button type="button" class="inline-flex items-center gap-1 rounded-control px-2 py-1 hover:bg-hueso hover:text-tinta" @click="quitarUsuario">
          <PhX :size="12" weight="bold" aria-hidden="true" />Quitar filtro
        </button>
      </p>

      <div v-if="cargando" class="h-72 animate-pulse rounded-tarjeta bg-hueso" aria-busy="true" />

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio v-else-if="!elementos.length" titulo="No hay reservaciones en esta lista">
        <template #icono><PhTicket :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
      </EstadoVacio>

      <template v-else>
        <div class="relative overflow-x-auto rounded-tarjeta border border-borde bg-superficie">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">Reservaciones</caption>
            <thead class="border-b border-borde text-xs text-tenue">
              <tr>
                <th scope="col" class="px-5 py-3 font-medium">Asistente</th>
                <th scope="col" class="px-5 py-3 font-medium">Evento</th>
                <th scope="col" class="hidden px-5 py-3 font-medium sm:table-cell">Estado</th>
                <th scope="col" class="hidden px-5 py-3 font-medium md:table-cell">Reservó</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-borde">
              <tr v-for="reservacion in elementos" :key="reservacion.id">
                <td class="px-5 py-3">
                  <span class="block text-tinta">{{ reservacion.asistente.nombre }}</span>
                  <span class="block text-xs break-all text-tenue">{{ reservacion.asistente.email }}</span>
                  <InsigniaEstado class="mt-1.5 sm:hidden" :tono="ESTADOS_RESERVACION[reservacion.estado].tono">
                    {{ ESTADOS_RESERVACION[reservacion.estado].texto }}
                  </InsigniaEstado>
                </td>
                <td class="max-w-40 px-5 py-3 sm:max-w-64">
                  <RouterLink :to="`/eventos/${reservacion.evento.id}`" class="block truncate text-tinta hover:underline">
                    {{ reservacion.evento.nombre }}
                  </RouterLink>
                  <span class="font-mono text-xs text-tenue">{{ formatearFechaCorta(reservacion.evento.fecha) }}</span>
                </td>
                <td class="hidden px-5 py-3 sm:table-cell">
                  <InsigniaEstado :tono="ESTADOS_RESERVACION[reservacion.estado].tono">{{ ESTADOS_RESERVACION[reservacion.estado].texto }}</InsigniaEstado>
                </td>
                <td class="hidden px-5 py-3 font-mono text-xs whitespace-nowrap text-tenue md:table-cell">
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
