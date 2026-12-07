<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { PhPlus, PhQrCode } from '@phosphor-icons/vue'
import { obtenerDashboardOrganizador } from '@/api/dashboard'
import type { DashboardOrganizador } from '@/api/tipos'
import { mensajeDeError } from '@/utils/errores'
import { completarDias } from '@/utils/fechas'
import { formatearFechaCorta, formatearHora } from '@/utils/formato'
import GraficaBarras from '@/components/organizador/GraficaBarras.vue'
import GenerarReporte from '@/components/organizador/GenerarReporte.vue'
import BarraProgreso from '@/components/ui/BarraProgreso.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'

const panel = ref<DashboardOrganizador | null>(null)
const cargando = ref(true)
const error = ref('')

const cargar = async () => {
  cargando.value = true
  error.value = ''
  try {
    panel.value = await obtenerDashboardOrganizador()
  } catch (e) {
    error.value = mensajeDeError(e)
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)

const metricas = computed(() => {
  if (!panel.value) return []
  const { resumen } = panel.value
  return [
    { etiqueta: 'Eventos creados', valor: resumen.eventosCreados, detalle: `${resumen.eventosPorEstado.borrador ?? 0} en borrador` },
    { etiqueta: 'Eventos activos', valor: resumen.eventosActivos, detalle: 'Publicados y por ocurrir' },
    {
      etiqueta: 'Reservaciones',
      valor: resumen.reservaciones.confirmadas,
      detalle: `${resumen.reservaciones.canceladas} canceladas`,
    },
    {
      etiqueta: 'Ocupación',
      valor: `${Math.round(resumen.ocupacion.porcentaje)} %`,
      detalle: `${resumen.ocupacion.espaciosOcupados} de ${resumen.ocupacion.capacidadTotal} espacios`,
    },
  ]
})

const reservaciones_por_dia = computed(() => completarDias(panel.value?.reservacionesPorDia ?? [], 30))
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex flex-col gap-3">
        <h1 class="titulo_editorial text-5xl">Panel</h1>
        <p class="text-tenue">Resumen de tus eventos y reservaciones de los últimos 30 días.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <BotonBase variante="secundario" a="/organizador/validar">
          <PhQrCode :size="16" weight="bold" aria-hidden="true" />Validar entradas
        </BotonBase>
        <BotonBase a="/organizador/eventos/nuevo"><PhPlus :size="16" weight="bold" aria-hidden="true" />Nuevo evento</BotonBase>
      </div>
    </header>

    <div v-if="cargando" class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      <div v-for="n in 4" :key="n" class="h-32 animate-pulse rounded-tarjeta bg-hueso" />
    </div>

    <div v-else-if="error" class="mt-10 flex flex-col items-start gap-4">
      <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
      <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
    </div>

    <template v-else-if="panel">
      <EstadoVacio
        v-if="panel.resumen.eventosCreados === 0"
        class="mt-10"
        titulo="Aún no has creado eventos"
        descripcion="Crea tu primer evento: queda en borrador hasta que lo publiques."
      >
        <BotonBase a="/organizador/eventos/nuevo">Crear evento</BotonBase>
      </EstadoVacio>

      <template v-else>
        <dl class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="metrica in metricas" :key="metrica.etiqueta" class="flex flex-col gap-2 rounded-tarjeta border border-borde bg-superficie p-6">
            <dt class="text-sm text-tenue">{{ metrica.etiqueta }}</dt>
            <dd class="font-serif text-5xl text-tinta" style="letter-spacing: -0.03em">{{ metrica.valor }}</dd>
            <dd class="text-xs text-tenue">{{ metrica.detalle }}</dd>
          </div>
        </dl>

        <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div class="rounded-tarjeta border border-borde bg-superficie p-6">
            <GraficaBarras :datos="reservaciones_por_dia" titulo="Reservaciones por día" />
          </div>

          <div class="flex flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-6">
            <div class="flex items-baseline justify-between">
              <h2 class="text-sm font-medium text-tinta">Próximos eventos</h2>
              <RouterLink to="/organizador/eventos" class="text-xs text-tenue hover:text-tinta">Ver todos</RouterLink>
            </div>
            <p v-if="!panel.eventosProximos.length" class="text-sm text-tenue">No tienes eventos publicados por ocurrir.</p>
            <ul class="flex flex-col divide-y divide-borde">
              <li v-for="evento in panel.eventosProximos" :key="evento.id" class="flex flex-col gap-2 py-3 first:pt-0">
                <div class="flex items-baseline justify-between gap-3">
                  <RouterLink :to="`/organizador/eventos/${evento.id}/reservaciones`" class="truncate text-sm text-tinta hover:underline">
                    {{ evento.nombre }}
                  </RouterLink>
                  <span class="shrink-0 font-mono text-xs text-tenue">{{ formatearFechaCorta(evento.fecha) }} · {{ formatearHora(evento.fecha) }}</span>
                </div>
                <BarraProgreso :porcentaje="evento.porcentajeOcupacion" :etiqueta="`Ocupación de ${evento.nombre}`" />
                <span class="text-xs text-tenue">
                  {{ evento.reservaciones }} reservaciones · {{ Math.round(evento.porcentajeOcupacion) }} % ocupado
                </span>
              </li>
            </ul>
          </div>
        </div>

        <GenerarReporte class="mt-4" />
      </template>
    </template>
  </section>
</template>
