<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { PhArrowLeft, PhClock, PhMapPin, PhUsers } from '@phosphor-icons/vue'
import { obtenerEvento } from '@/api/eventos'
import { reservar, type ReservacionCreada } from '@/api/reservaciones'
import { ErrorApi } from '@/api/cliente'
import type { EstadoEvento, Evento } from '@/api/tipos'
import { useSesionStore } from '@/stores/sesion'
import { mensajeDeError } from '@/utils/errores'
import { esPocoCupo, formatearFechaLarga, formatearHora, formatearPrecio, textoEspacios } from '@/utils/formato'
import PortadaEvento from '@/components/eventos/PortadaEvento.vue'
import ListaComentarios from '@/components/eventos/ListaComentarios.vue'
import InsigniaEstado, { type TonoInsignia } from '@/components/ui/InsigniaEstado.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'

const props = defineProps<{ id: string }>()
const sesion = useSesionStore()

const evento = ref<Evento | null>(null)
const cargando = ref(true)
const error = ref('')
const no_existe = ref(false)

const cargar = async () => {
  cargando.value = true
  error.value = ''
  no_existe.value = false
  try {
    evento.value = await obtenerEvento(props.id)
    document.title = `${evento.value.nombre} · EventHub`
  } catch (e) {
    // 404 y 400 (id con formato inválido) se tratan igual: el evento no existe o no es visible
    if (e instanceof ErrorApi && (e.estado === 404 || e.estado === 400)) no_existe.value = true
    else error.value = mensajeDeError(e)
  } finally {
    cargando.value = false
  }
}

watch(() => props.id, cargar, { immediate: true })

const reservando = ref(false)
const error_reserva = ref('')
const reserva_creada = ref<ReservacionCreada | null>(null)

const reservarEvento = async () => {
  if (!evento.value) return
  reservando.value = true
  error_reserva.value = ''
  try {
    reserva_creada.value = await reservar(evento.value.id)
    // Se vuelve a pedir el evento para mostrar el cupo real después de reservar
    evento.value = await obtenerEvento(evento.value.id)
  } catch (e) {
    error_reserva.value = mensajeDeError(e)
  } finally {
    reservando.value = false
  }
}

const ESTADOS: Record<EstadoEvento, { texto: string; tono: TonoInsignia }> = {
  publicado: { texto: 'Publicado', tono: 'verde' },
  borrador: { texto: 'Borrador', tono: 'neutro' },
  cancelado: { texto: 'Cancelado', tono: 'rojo' },
  finalizado: { texto: 'Finalizado', tono: 'neutro' },
}

// Por qué no se puede reservar, en el orden en que el backend lo valida
const motivo_sin_reserva = computed(() => {
  if (!evento.value) return ''
  if (evento.value.estado === 'cancelado') return 'Este evento fue cancelado.'
  if (evento.value.estado !== 'publicado') return 'Este evento no está abierto a reservaciones.'
  if (new Date(evento.value.fecha) <= new Date()) return 'Este evento ya ocurrió.'
  if (evento.value.espaciosDisponibles === 0) return 'No quedan espacios disponibles.'
  return ''
})
</script>

<template>
  <section class="contenedor py-10 sm:py-14">
    <RouterLink to="/eventos" class="inline-flex items-center gap-2 text-sm text-tenue hover:text-tinta">
      <PhArrowLeft :size="16" weight="bold" aria-hidden="true" />
      Todos los eventos
    </RouterLink>

    <div v-if="cargando" class="mt-6 flex flex-col gap-6" aria-busy="true">
      <div class="aspect-[16/7] animate-pulse rounded-tarjeta bg-hueso" />
      <div class="h-10 w-2/3 animate-pulse rounded bg-hueso" />
      <div class="h-4 w-1/2 animate-pulse rounded bg-hueso" />
    </div>

    <EstadoVacio
      v-else-if="no_existe"
      class="mt-6"
      titulo="Este evento no existe"
      descripcion="Puede que se haya eliminado o que el enlace esté incompleto."
    >
      <BotonBase a="/eventos">Ver eventos</BotonBase>
    </EstadoVacio>

    <div v-else-if="error" class="mt-6 flex flex-col items-start gap-4">
      <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
      <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
    </div>

    <article v-else-if="evento" class="mt-6">
      <PortadaEvento :fecha="evento.fecha" :categoria="evento.categoria" :imagen-url="evento.imagenUrl" grande />

      <!-- Móvil: datos, reserva y luego opiniones. Escritorio: la reserva queda fija a la derecha -->
      <div class="mt-10 grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div class="flex flex-col gap-10 lg:col-start-1 lg:row-start-1">
          <header class="flex flex-col gap-4">
            <InsigniaEstado v-if="evento.estado !== 'publicado'" class="self-start" :tono="ESTADOS[evento.estado].tono">
              {{ ESTADOS[evento.estado].texto }}
            </InsigniaEstado>
            <h1 class="titulo_editorial text-4xl sm:text-6xl">{{ evento.nombre }}</h1>
            <p class="text-tenue">
              Organiza <span class="text-tinta">{{ evento.organizador.nombre }}</span> · {{ evento.categoria.nombre }}
            </p>
          </header>

          <div>
            <h2 class="sr-only">Descripción</h2>
            <p class="max-w-prose text-lg whitespace-pre-line text-tinta-suave">{{ evento.descripcion }}</p>
          </div>

        </div>

        <aside class="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div class="flex flex-col gap-5 rounded-tarjeta border border-borde bg-superficie p-6">
            <p class="font-serif text-4xl text-tinta" style="letter-spacing: -0.02em">{{ formatearPrecio(evento.precio) }}</p>

            <dl class="flex flex-col gap-4 text-sm">
              <div class="flex gap-3">
                <dt><PhClock :size="18" weight="bold" class="text-tenue" aria-hidden="true" /><span class="sr-only">Fecha y hora</span></dt>
                <dd>
                  <span class="block text-tinta first-letter:uppercase">{{ formatearFechaLarga(evento.fecha) }}</span>
                  <span class="text-tenue">{{ formatearHora(evento.fecha) }}</span>
                </dd>
              </div>
              <div class="flex gap-3">
                <dt><PhMapPin :size="18" weight="bold" class="text-tenue" aria-hidden="true" /><span class="sr-only">Ubicación</span></dt>
                <dd>
                  <span class="block text-tinta">{{ evento.ubicacion.direccion }}</span>
                  <span class="text-tenue">{{ evento.ubicacion.ciudad }}</span>
                </dd>
              </div>
              <div class="flex gap-3">
                <dt><PhUsers :size="18" weight="bold" class="text-tenue" aria-hidden="true" /><span class="sr-only">Cupo</span></dt>
                <dd
                  :class="esPocoCupo(evento.espaciosDisponibles, evento.capacidadMaxima) || evento.espaciosDisponibles === 0 ? 'text-rojo-texto' : 'text-tinta'"
                >
                  {{ textoEspacios(evento.espaciosDisponibles, evento.capacidadMaxima) }}
                </dd>
              </div>
            </dl>

            <div class="flex flex-col gap-3 border-t border-borde pt-5">
              <template v-if="reserva_creada">
                <AvisoMensaje tipo="exito">Reservación confirmada. Te enviamos la entrada por correo.</AvisoMensaje>
                <BotonBase class="w-full" :a="`/mis-entradas/${reserva_creada.entrada.id}`">Ver mi entrada</BotonBase>
              </template>
              <p v-else-if="motivo_sin_reserva" class="text-sm text-tenue">{{ motivo_sin_reserva }}</p>
              <BotonBase
                v-else-if="!sesion.autenticado"
                class="w-full"
                :a="{ path: '/login', query: { redirigir: `/eventos/${evento.id}` } }"
              >
                Inicia sesión para reservar
              </BotonBase>
              <template v-else>
                <AvisoMensaje v-if="error_reserva" tipo="error">{{ error_reserva }}</AvisoMensaje>
                <BotonBase class="w-full" :cargando="reservando" @click="reservarEvento">Reservar mi espacio</BotonBase>
                <p class="text-xs text-tenue">Puedes cancelar hasta 24 horas antes del evento.</p>
              </template>
            </div>
          </div>
        </aside>

        <ListaComentarios class="lg:col-start-1 lg:row-start-2" :evento="evento" />
      </div>
    </article>
  </section>
</template>
