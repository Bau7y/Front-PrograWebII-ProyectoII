<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { PhCalendarPlus, PhPlus } from '@phosphor-icons/vue'
import { cancelarEvento, listarMisEventos, publicarEvento } from '@/api/eventos'
import type { EstadoEvento, Evento } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { mensajeDeError } from '@/utils/errores'
import { ESTADOS_EVENTO } from '@/utils/estados'
import { formatearFechaCorta, formatearHora, formatearPrecio } from '@/utils/formato'
import SelectorSegmentado from '@/components/ui/SelectorSegmentado.vue'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import BarraProgreso from '@/components/ui/BarraProgreso.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import DialogoConfirmacion from '@/components/ui/DialogoConfirmacion.vue'

type Filtro = 'todos' | EstadoEvento
const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'borrador', etiqueta: 'Borradores' },
  { valor: 'publicado', etiqueta: 'Publicados' },
  { valor: 'finalizado', etiqueta: 'Finalizados' },
  { valor: 'cancelado', etiqueta: 'Cancelados' },
]

const ruta = useRoute()
const filtro = ref<Filtro>('todos')
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (estado, page) =>
  listarMisEventos({ status: estado === 'todos' ? undefined : estado, page, limit: 10 }),
)

// Mensaje que deja el formulario al guardar (?guardado=creado|editado)
const AVISOS_GUARDADO: Record<string, string> = {
  creado: 'Evento creado en borrador. Publícalo cuando esté listo.',
  publicado: 'Evento creado y publicado.',
  'sin-publicar': 'El evento se creó en borrador, pero no se pudo publicar. Intenta publicarlo desde esta lista.',
  editado: 'Cambios guardados.',
}
const aviso = ref(typeof ruta.query.guardado === 'string' ? (AVISOS_GUARDADO[ruta.query.guardado] ?? '') : '')
const error_accion = ref('')

type Accion = { tipo: 'publicar' | 'cancelar'; evento: Evento }
const accion = ref<Accion | null>(null)
const procesando = ref(false)

const formato_mes = new Intl.DateTimeFormat('es-CR', { month: 'short' })
const formatearMes = (iso: string) => formato_mes.format(new Date(iso)).replace('.', '')

const esEditable = (evento: Evento) => evento.estado === 'borrador' || evento.estado === 'publicado'
const yaOcurrio = (evento: Evento) => new Date(evento.fecha) <= new Date()

const confirmar = async () => {
  if (!accion.value) return
  procesando.value = true
  error_accion.value = ''
  try {
    const { tipo, evento } = accion.value
    if (tipo === 'publicar') {
      await publicarEvento(evento.id)
      aviso.value = `"${evento.nombre}" ya está publicado y abierto a reservaciones.`
    } else {
      await cancelarEvento(evento.id)
      aviso.value = `"${evento.nombre}" fue cancelado. Sus reservaciones se cancelaron y las entradas quedaron anuladas.`
    }
    accion.value = null
    await cargar()
  } catch (e) {
    error_accion.value = mensajeDeError(e)
  } finally {
    procesando.value = false
  }
}
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex flex-col gap-3">
        <h1 class="titulo_editorial text-5xl">Mis eventos</h1>
        <p class="text-tenue">Los eventos nuevos quedan en borrador hasta que los publiques.</p>
      </div>
      <BotonBase a="/organizador/eventos/nuevo"><PhPlus :size="16" weight="bold" aria-hidden="true" />Nuevo evento</BotonBase>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <SelectorSegmentado v-model="filtro" :opciones="FILTROS" etiqueta="Filtrar por estado" class="self-start" />
      <AvisoMensaje v-if="aviso" tipo="exito">{{ aviso }}</AvisoMensaje>

      <div v-if="cargando" class="flex flex-col gap-3" aria-busy="true">
        <div v-for="n in 3" :key="n" class="h-32 animate-pulse rounded-tarjeta bg-hueso" />
      </div>

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio v-else-if="!elementos.length" titulo="No hay eventos en esta lista">
        <template #icono><PhCalendarPlus :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
        <BotonBase a="/organizador/eventos/nuevo">Crear evento</BotonBase>
      </EstadoVacio>

      <template v-else>
        <ul class="flex flex-col gap-3">
          <li
            v-for="evento in elementos"
            :key="evento.id"
            class="grid gap-5 overflow-hidden rounded-tarjeta border border-borde bg-superficie sm:grid-cols-[9rem_1fr]"
          >
            <!-- Miniatura compacta: la foto si existe; si no, el día y mes del evento -->
            <div class="relative hidden overflow-hidden bg-hueso sm:block">
              <img
                v-if="evento.imagenUrl"
                :src="evento.imagenUrl"
                alt=""
                loading="lazy"
                class="absolute inset-0 size-full object-cover"
              />
              <div v-else class="absolute inset-0 flex flex-col items-center justify-center text-tinta-suave" aria-hidden="true">
                <span class="font-serif text-5xl leading-none" style="letter-spacing: -0.04em">{{ new Date(evento.fecha).getDate() }}</span>
                <span class="mt-1 text-xs tracking-[0.05em] uppercase">{{ formatearMes(evento.fecha) }}</span>
              </div>
            </div>
            <div class="flex flex-col gap-3 p-5 sm:pl-0">
              <div class="flex flex-wrap items-center gap-2">
                <InsigniaEstado :tono="ESTADOS_EVENTO[evento.estado].tono">{{ ESTADOS_EVENTO[evento.estado].texto }}</InsigniaEstado>
                <span class="font-mono text-xs text-tenue">
                  {{ formatearFechaCorta(evento.fecha) }} · {{ formatearHora(evento.fecha) }} · {{ evento.ubicacion.ciudad }} ·
                  {{ formatearPrecio(evento.precio) }}
                </span>
              </div>
              <RouterLink :to="`/eventos/${evento.id}`" class="text-lg font-medium text-tinta underline-offset-4 hover:underline">
                {{ evento.nombre }}
              </RouterLink>
              <div class="flex max-w-sm flex-col gap-1.5">
                <BarraProgreso
                  :porcentaje="((evento.capacidadMaxima - evento.espaciosDisponibles) / evento.capacidadMaxima) * 100"
                  :etiqueta="`Ocupación de ${evento.nombre}`"
                />
                <span class="text-xs text-tenue">
                  {{ evento.capacidadMaxima - evento.espaciosDisponibles }} de {{ evento.capacidadMaxima }} espacios reservados
                </span>
              </div>
              <div class="mt-1 flex flex-wrap gap-2">
                <BotonBase
                  v-if="evento.estado === 'borrador'"
                  :deshabilitado="yaOcurrio(evento)"
                  @click="accion = { tipo: 'publicar', evento }; aviso = ''"
                >
                  Publicar
                </BotonBase>
                <BotonBase v-if="esEditable(evento)" variante="secundario" :a="`/organizador/eventos/${evento.id}/editar`">Editar</BotonBase>
                <BotonBase variante="secundario" :a="`/organizador/eventos/${evento.id}/reservaciones`">Reservaciones</BotonBase>
                <BotonBase v-if="esEditable(evento)" variante="fantasma" @click="accion = { tipo: 'cancelar', evento }; aviso = ''">
                  Cancelar evento
                </BotonBase>
              </div>
              <p v-if="evento.estado === 'borrador' && yaOcurrio(evento)" class="text-xs text-rojo-texto">
                La fecha ya pasó: edítala para poder publicar.
              </p>
            </div>
          </li>
        </ul>
        <PaginadorLista v-if="paginacion" :paginacion="paginacion" @cambiar="pagina = $event" />
      </template>
    </div>

    <DialogoConfirmacion
      :abierto="accion !== null"
      :titulo="accion?.tipo === 'publicar' ? '¿Publicar este evento?' : '¿Cancelar este evento?'"
      :confirmar="accion?.tipo === 'publicar' ? 'Publicar' : 'Sí, cancelar evento'"
      cancelar="Volver"
      :peligroso="accion?.tipo === 'cancelar'"
      :cargando="procesando"
      @confirmar="confirmar"
      @cerrar="accion = null; error_accion = ''"
    >
      <template v-if="accion">
        <p v-if="accion.tipo === 'publicar'">
          <strong class="text-tinta">{{ accion.evento.nombre }}</strong> aparecerá en el catálogo y cualquiera podrá reservar.
        </p>
        <p v-else>
          Se cancelarán las reservaciones de <strong class="text-tinta">{{ accion.evento.nombre }}</strong> y sus entradas quedarán
          anuladas. Esta acción no se puede deshacer.
        </p>
      </template>
      <AvisoMensaje v-if="error_accion" class="mt-3" tipo="error">{{ error_accion }}</AvisoMensaje>
    </DialogoConfirmacion>
  </section>
</template>
