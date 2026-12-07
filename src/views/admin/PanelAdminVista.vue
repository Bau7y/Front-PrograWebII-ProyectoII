<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { obtenerDashboardAdministrador } from '@/api/dashboard'
import type { DashboardAdministrador, EstadoEvento } from '@/api/tipos'
import { mensajeDeError } from '@/utils/errores'
import { ESTADOS_EVENTO } from '@/utils/estados'
import { completarDias } from '@/utils/fechas'
import { formatearFechaCorta } from '@/utils/formato'
import GraficaBarras from '@/components/organizador/GraficaBarras.vue'
import BarraProgreso from '@/components/ui/BarraProgreso.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

const panel = ref<DashboardAdministrador | null>(null)
const cargando = ref(true)
const error = ref('')

const cargar = async () => {
  cargando.value = true
  error.value = ''
  try {
    panel.value = await obtenerDashboardAdministrador()
  } catch (e) {
    error.value = mensajeDeError(e)
  } finally {
    cargando.value = false
  }
}
onMounted(cargar)

const metricas = computed(() => {
  if (!panel.value) return []
  const { usuarios, eventos, reservaciones, entradas, comentarios, categorias } = panel.value.resumen
  return [
    {
      etiqueta: 'Usuarios',
      valor: usuarios.total,
      detalle: `${usuarios.porRol.organizador} organizadores · ${usuarios.porEstado.suspendido} suspendidos`,
      enlace: '/admin/usuarios',
    },
    { etiqueta: 'Eventos activos', valor: eventos.activos, detalle: `${eventos.total} en total`, enlace: '/admin/eventos' },
    {
      etiqueta: 'Reservaciones',
      valor: reservaciones.confirmadas,
      detalle: `${reservaciones.canceladas} canceladas`,
      enlace: '/admin/reservaciones',
    },
    {
      etiqueta: 'Ocupación',
      valor: `${Math.round(eventos.ocupacion.porcentaje)} %`,
      detalle: `${eventos.ocupacion.espaciosOcupados} de ${eventos.ocupacion.capacidadTotal} espacios en eventos activos`,
    },
    { etiqueta: 'Entradas usadas', valor: entradas.usada, detalle: `${entradas.valida} válidas · ${entradas.anulada} anuladas` },
    {
      etiqueta: 'Calificación promedio',
      valor: comentarios.promedioCalificacion === null ? '—' : comentarios.promedioCalificacion.toLocaleString('es-CR'),
      detalle: `${comentarios.total} opiniones`,
      enlace: '/admin/comentarios',
    },
    { etiqueta: 'Categorías', valor: categorias, detalle: 'Para clasificar eventos', enlace: '/admin/categorias' },
  ]
})

const eventos_por_estado = computed(() => {
  if (!panel.value) return []
  const { porEstado, total } = panel.value.resumen.eventos
  return (Object.keys(ESTADOS_EVENTO) as EstadoEvento[]).map((estado) => ({
    estado,
    cantidad: porEstado[estado] ?? 0,
    porcentaje: total ? ((porEstado[estado] ?? 0) / total) * 100 : 0,
  }))
})

const reservaciones_por_dia = computed(() => completarDias(panel.value?.reservacionesPorDia ?? [], 30))
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Administración</h1>
      <p class="text-tenue">Estado general de la plataforma. Las reservaciones por día cubren los últimos 30 días.</p>
    </header>

    <div v-if="cargando" class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      <div v-for="n in 8" :key="n" class="h-32 animate-pulse rounded-tarjeta bg-hueso" />
    </div>

    <div v-else-if="error" class="mt-10 flex flex-col items-start gap-4">
      <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
      <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
    </div>

    <template v-else-if="panel">
      <dl class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="metrica in metricas"
          :key="metrica.etiqueta"
          class="relative flex flex-col gap-2 rounded-tarjeta border border-borde bg-superficie p-6"
          :class="metrica.enlace ? 'transition-shadow hover:shadow-[var(--sombra_hover)]' : ''"
        >
          <dt class="text-sm text-tenue">
            <RouterLink v-if="metrica.enlace" :to="metrica.enlace" class="after:absolute after:inset-0">{{ metrica.etiqueta }}</RouterLink>
            <template v-else>{{ metrica.etiqueta }}</template>
          </dt>
          <dd class="font-serif text-5xl text-tinta" style="letter-spacing: -0.03em">{{ metrica.valor }}</dd>
          <dd class="text-xs text-tenue">{{ metrica.detalle }}</dd>
        </div>
      </dl>

      <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div class="rounded-tarjeta border border-borde bg-superficie p-6">
          <GraficaBarras :datos="reservaciones_por_dia" titulo="Reservaciones por día" />
        </div>

        <div class="flex flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-6">
          <h2 class="text-sm font-medium text-tinta">Eventos más reservados</h2>
          <p v-if="!panel.eventosMasReservados.length" class="text-sm text-tenue">Todavía no hay reservaciones confirmadas.</p>
          <ol class="flex flex-col divide-y divide-borde">
            <li v-for="(evento, indice) in panel.eventosMasReservados" :key="evento.id" class="flex items-baseline gap-3 py-2.5 first:pt-0">
              <span class="w-4 shrink-0 font-mono text-xs text-tenue">{{ indice + 1 }}</span>
              <RouterLink :to="`/eventos/${evento.id}`" class="min-w-0 flex-1 truncate text-sm text-tinta hover:underline">
                {{ evento.nombre }}
              </RouterLink>
              <span class="shrink-0 font-mono text-xs text-tenue">{{ formatearFechaCorta(evento.fecha) }}</span>
              <span class="w-10 shrink-0 text-right text-sm text-tinta">{{ evento.reservaciones }}</span>
            </li>
          </ol>
        </div>
      </div>

      <div class="mt-4 rounded-tarjeta border border-borde bg-superficie p-6">
        <h2 class="text-sm font-medium text-tinta">Eventos por estado</h2>
        <ul class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="fila in eventos_por_estado" :key="fila.estado" class="flex flex-col gap-2">
            <div class="flex items-baseline justify-between text-sm">
              <RouterLink :to="{ path: '/admin/eventos', query: { estado: fila.estado } }" class="text-tenue hover:text-tinta">
                {{ ESTADOS_EVENTO[fila.estado].texto }}
              </RouterLink>
              <span class="text-tinta">{{ fila.cantidad }}</span>
            </div>
            <BarraProgreso :porcentaje="fila.porcentaje" :etiqueta="`Eventos ${ESTADOS_EVENTO[fila.estado].texto.toLowerCase()}`" />
          </li>
        </ul>
      </div>
    </template>
  </section>
</template>
