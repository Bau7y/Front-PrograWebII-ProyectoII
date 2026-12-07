<script setup lang="ts">
import { ref } from 'vue'
import { PhClock, PhMapPin, PhTicket } from '@phosphor-icons/vue'
import { cancelarReservacion, listarMisReservaciones } from '@/api/reservaciones'
import type { EstadoReservacion, Reservacion } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { mensajeDeError } from '@/utils/errores'
import { ESTADOS_RESERVACION, sePuedeCancelar } from '@/utils/estados'
import { formatearFechaCorta, formatearFechaLarga, formatearHora } from '@/utils/formato'
import SelectorSegmentado from '@/components/ui/SelectorSegmentado.vue'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import DialogoConfirmacion from '@/components/ui/DialogoConfirmacion.vue'

type Filtro = 'todas' | EstadoReservacion
const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'confirmada', etiqueta: 'Confirmadas' },
  { valor: 'cancelada', etiqueta: 'Canceladas' },
]

const filtro = ref<Filtro>('confirmada')
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (estado, page) =>
  listarMisReservaciones({ status: estado === 'todas' ? undefined : estado, page, limit: 10 }),
)

const por_cancelar = ref<Reservacion | null>(null)
const cancelando = ref(false)
const error_cancelar = ref('')
const aviso = ref('')

const confirmarCancelacion = async () => {
  if (!por_cancelar.value) return
  cancelando.value = true
  error_cancelar.value = ''
  try {
    await cancelarReservacion(por_cancelar.value.id)
    aviso.value = `Cancelaste tu reservación para "${por_cancelar.value.evento.nombre}". Tu entrada quedó anulada.`
    por_cancelar.value = null
    await cargar()
  } catch (e) {
    error_cancelar.value = mensajeDeError(e)
  } finally {
    cancelando.value = false
  }
}
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Mis reservaciones</h1>
      <p class="text-tenue">Puedes cancelar una reservación hasta 24 horas antes del evento.</p>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <SelectorSegmentado v-model="filtro" :opciones="FILTROS" etiqueta="Filtrar por estado" class="self-start" />
      <AvisoMensaje v-if="aviso" tipo="exito">{{ aviso }}</AvisoMensaje>

      <div v-if="cargando" class="flex flex-col gap-3" aria-busy="true">
        <div v-for="n in 3" :key="n" class="h-24 animate-pulse rounded-tarjeta bg-hueso" />
      </div>

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio
        v-else-if="!elementos.length"
        :titulo="filtro === 'cancelada' ? 'No tienes reservaciones canceladas' : 'Todavía no tienes reservaciones'"
        descripcion="Cuando reserves un evento aparecerá aquí junto con tu entrada."
      >
        <template #icono><PhTicket :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
        <BotonBase v-if="filtro !== 'cancelada'" a="/eventos">Explorar eventos</BotonBase>
      </EstadoVacio>

      <template v-else>
        <ul class="flex flex-col gap-3">
          <li
            v-for="reservacion in elementos"
            :key="reservacion.id"
            class="flex flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="flex flex-col gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <InsigniaEstado :tono="ESTADOS_RESERVACION[reservacion.estado].tono">
                  {{ ESTADOS_RESERVACION[reservacion.estado].texto }}
                </InsigniaEstado>
                <InsigniaEstado v-if="reservacion.evento.estado === 'cancelado'" tono="rojo">Evento cancelado</InsigniaEstado>
              </div>
              <RouterLink :to="`/eventos/${reservacion.evento.id}`" class="text-lg font-medium text-tinta underline-offset-4 hover:underline">
                {{ reservacion.evento.nombre }}
              </RouterLink>
              <p class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-tenue">
                <span class="flex items-center gap-1.5 first-letter:uppercase">
                  <PhClock :size="15" weight="bold" aria-hidden="true" />
                  {{ formatearFechaLarga(reservacion.evento.fecha) }} · {{ formatearHora(reservacion.evento.fecha) }}
                </span>
                <span class="flex items-center gap-1.5">
                  <PhMapPin :size="15" weight="bold" aria-hidden="true" />{{ reservacion.evento.ubicacion.ciudad }}
                </span>
              </p>
              <p class="font-mono text-xs text-tenue">
                Reservada el {{ formatearFechaCorta(reservacion.creadaEn) }}
                <template v-if="reservacion.canceladaEn"> · cancelada el {{ formatearFechaCorta(reservacion.canceladaEn) }}</template>
              </p>
            </div>
            <p
              v-if="reservacion.estado === 'confirmada' && new Date(reservacion.evento.fecha) <= new Date()"
              class="shrink-0 text-sm text-tenue"
            >
              El evento ya ocurrió
            </p>
            <div v-else-if="reservacion.estado === 'confirmada'" class="flex shrink-0 flex-col items-start gap-1 sm:items-end">
              <BotonBase
                variante="secundario"
                :deshabilitado="!sePuedeCancelar(reservacion.evento.fecha)"
                @click="por_cancelar = reservacion; aviso = ''"
              >
                Cancelar reservación
              </BotonBase>
              <span v-if="!sePuedeCancelar(reservacion.evento.fecha)" class="text-xs text-tenue">Faltan menos de 24 h</span>
            </div>
          </li>
        </ul>
        <PaginadorLista v-if="paginacion" :paginacion="paginacion" @cambiar="pagina = $event" />
      </template>
    </div>

    <DialogoConfirmacion
      :abierto="por_cancelar !== null"
      titulo="¿Cancelar esta reservación?"
      confirmar="Sí, cancelar"
      cancelar="Mantener"
      peligroso
      :cargando="cancelando"
      @confirmar="confirmarCancelacion"
      @cerrar="por_cancelar = null; error_cancelar = ''"
    >
      <p v-if="por_cancelar">
        Se liberará tu espacio en <strong class="text-tinta">{{ por_cancelar.evento.nombre }}</strong> y tu entrada quedará
        anulada. Esta acción no se puede deshacer.
      </p>
      <AvisoMensaje v-if="error_cancelar" class="mt-3" tipo="error">{{ error_cancelar }}</AvisoMensaje>
    </DialogoConfirmacion>
  </section>
</template>
