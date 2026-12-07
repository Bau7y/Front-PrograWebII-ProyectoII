<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PhCalendarBlank, PhMagnifyingGlass, PhX } from '@phosphor-icons/vue'
import { listarEventosAdmin } from '@/api/admin'
import { cancelarEvento, publicarEvento } from '@/api/eventos'
import type { EstadoEvento, Evento } from '@/api/tipos'
import { useListaPaginada } from '@/composables/useListaPaginada'
import { useBusquedaDiferida } from '@/composables/useBusquedaDiferida'
import { mensajeDeError } from '@/utils/errores'
import { ESTADOS_EVENTO } from '@/utils/estados'
import { formatearFechaCorta, formatearHora } from '@/utils/formato'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import PaginadorLista from '@/components/ui/PaginadorLista.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import DialogoConfirmacion from '@/components/ui/DialogoConfirmacion.vue'

const ruta = useRoute()
const router = useRouter()

const texto = (valor: unknown) => (typeof valor === 'string' ? valor : '')
// ?organizador=<id>&nombre=<nombre> llega desde la página de usuarios
const organizador = computed(() => texto(ruta.query.organizador))
const nombre_organizador = computed(() => texto(ruta.query.nombre))

const estado = ref<EstadoEvento | ''>((texto(ruta.query.estado) as EstadoEvento) in ESTADOS_EVENTO ? (texto(ruta.query.estado) as EstadoEvento) : '')
const { texto: busqueda, aplicado: busqueda_aplicada } = useBusquedaDiferida()

const filtro = computed(() => ({ estado: estado.value, busqueda: busqueda_aplicada.value, organizador: organizador.value }))
const { elementos, paginacion, pagina, cargando, error, cargar } = useListaPaginada(filtro, (f, page) =>
  listarEventosAdmin({
    status: f.estado || undefined,
    search: f.busqueda || undefined,
    organizer: f.organizador || undefined,
    page,
    limit: 15,
  }),
)

const quitarOrganizador = () => router.replace({ query: { ...ruta.query, organizador: undefined, nombre: undefined } })

type Accion = { tipo: 'publicar' | 'cancelar'; evento: Evento }
const accion = ref<Accion | null>(null)
const procesando = ref(false)
const error_accion = ref('')
const aviso = ref('')

const confirmar = async () => {
  if (!accion.value) return
  procesando.value = true
  error_accion.value = ''
  try {
    const { tipo, evento } = accion.value
    if (tipo === 'publicar') await publicarEvento(evento.id)
    else await cancelarEvento(evento.id)
    aviso.value = tipo === 'publicar' ? `"${evento.nombre}" publicado.` : `"${evento.nombre}" cancelado; sus reservaciones se cancelaron.`
    accion.value = null
    await cargar()
  } catch (e) {
    error_accion.value = mensajeDeError(e)
  } finally {
    procesando.value = false
  }
}

const clase_control = 'rounded-control border border-borde bg-superficie px-3 py-2 text-sm text-tinta outline-none focus:border-tinta'
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Eventos</h1>
      <p class="text-tenue">Todos los eventos de la plataforma, en cualquier estado.</p>
    </header>

    <div class="mt-8 flex flex-col gap-6">
      <div class="flex flex-col gap-3 sm:flex-row" role="search">
        <div class="relative flex-1">
          <PhMagnifyingGlass :size="16" weight="bold" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tenue" aria-hidden="true" />
          <label for="buscar-evento" class="sr-only">Buscar por nombre o descripción</label>
          <input id="buscar-evento" v-model="busqueda" type="search" maxlength="100" placeholder="Buscar por nombre o descripción" :class="[clase_control, 'w-full pl-9']" />
        </div>
        <label class="sr-only" for="filtro-estado-evento">Estado</label>
        <select id="filtro-estado-evento" v-model="estado" :class="clase_control">
          <option value="">Todos los estados</option>
          <option v-for="(datos, valor) in ESTADOS_EVENTO" :key="valor" :value="valor">{{ datos.texto }}</option>
        </select>
      </div>

      <p v-if="organizador" class="flex items-center gap-2 text-sm text-tenue">
        Organizados por <strong class="font-medium text-tinta">{{ nombre_organizador || 'el usuario seleccionado' }}</strong>
        <button type="button" class="inline-flex items-center gap-1 rounded-control px-2 py-1 hover:bg-hueso hover:text-tinta" @click="quitarOrganizador">
          <PhX :size="12" weight="bold" aria-hidden="true" />Quitar filtro
        </button>
      </p>

      <AvisoMensaje v-if="aviso" tipo="exito">{{ aviso }}</AvisoMensaje>

      <div v-if="cargando" class="h-72 animate-pulse rounded-tarjeta bg-hueso" aria-busy="true" />

      <div v-else-if="error" class="flex flex-col items-start gap-4">
        <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
        <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
      </div>

      <EstadoVacio v-else-if="!elementos.length" titulo="Ningún evento coincide con los filtros">
        <template #icono><PhCalendarBlank :size="28" weight="bold" class="text-tenue" aria-hidden="true" /></template>
      </EstadoVacio>

      <template v-else>
        <div class="overflow-x-auto rounded-tarjeta border border-borde bg-superficie">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">Eventos</caption>
            <thead class="border-b border-borde text-xs text-tenue">
              <tr>
                <th scope="col" class="px-5 py-3 font-medium">Evento</th>
                <th v-if="!organizador" scope="col" class="px-5 py-3 font-medium">Organizador</th>
                <th scope="col" class="px-5 py-3 font-medium">Fecha</th>
                <th scope="col" class="px-5 py-3 font-medium">Estado</th>
                <th scope="col" class="px-5 py-3 font-medium">Cupo</th>
                <th scope="col" class="px-5 py-3 font-medium"><span class="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-borde">
              <tr v-for="evento in elementos" :key="evento.id">
                <td class="max-w-64 px-5 py-3">
                  <RouterLink :to="`/eventos/${evento.id}`" class="block truncate text-tinta hover:underline">{{ evento.nombre }}</RouterLink>
                  <span class="text-xs text-tenue">{{ evento.categoria.nombre }} · {{ evento.ubicacion.ciudad }}</span>
                </td>
                <td v-if="!organizador" class="px-5 py-3 whitespace-nowrap text-tenue">{{ evento.organizador.nombre }}</td>
                <td class="px-5 py-3 font-mono text-xs whitespace-nowrap text-tenue">
                  {{ formatearFechaCorta(evento.fecha) }} · {{ formatearHora(evento.fecha) }}
                </td>
                <td class="px-5 py-3"><InsigniaEstado :tono="ESTADOS_EVENTO[evento.estado].tono">{{ ESTADOS_EVENTO[evento.estado].texto }}</InsigniaEstado></td>
                <td class="px-5 py-3 font-mono text-xs text-tenue">
                  {{ evento.capacidadMaxima - evento.espaciosDisponibles }}/{{ evento.capacidadMaxima }}
                </td>
                <td class="px-5 py-3">
                  <div class="flex min-w-40 flex-wrap justify-end gap-1">
                    <RouterLink :to="`/organizador/eventos/${evento.id}/reservaciones`" class="rounded-control px-2.5 py-1.5 text-tenue hover:bg-hueso hover:text-tinta">
                      Reservaciones
                    </RouterLink>
                    <RouterLink
                      v-if="evento.estado === 'borrador' || evento.estado === 'publicado'"
                      :to="`/organizador/eventos/${evento.id}/editar`"
                      class="rounded-control px-2.5 py-1.5 text-tenue hover:bg-hueso hover:text-tinta"
                    >
                      Editar
                    </RouterLink>
                    <button
                      v-if="evento.estado === 'borrador'"
                      type="button"
                      class="rounded-control px-2.5 py-1.5 text-tenue hover:bg-hueso hover:text-tinta"
                      @click="accion = { tipo: 'publicar', evento }; aviso = ''; error_accion = ''"
                    >
                      Publicar
                    </button>
                    <button
                      v-if="evento.estado === 'borrador' || evento.estado === 'publicado'"
                      type="button"
                      class="rounded-control px-2.5 py-1.5 text-tenue hover:bg-hueso hover:text-rojo-texto"
                      @click="accion = { tipo: 'cancelar', evento }; aviso = ''; error_accion = ''"
                    >
                      Cancelar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
      @cerrar="accion = null"
    >
      <p v-if="accion?.tipo === 'publicar'">
        <strong class="text-tinta">{{ accion.evento.nombre }}</strong> aparecerá en el catálogo público.
      </p>
      <p v-else-if="accion">
        Se cancelarán las reservaciones de <strong class="text-tinta">{{ accion.evento.nombre }}</strong> y sus entradas quedarán anuladas.
        El organizador ({{ accion.evento.organizador.nombre }}) verá el evento como cancelado. No se puede deshacer.
      </p>
      <AvisoMensaje v-if="error_accion" class="mt-3" tipo="error">{{ error_accion }}</AvisoMensaje>
    </DialogoConfirmacion>
  </section>
</template>
