<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { PhArrowRight, PhCalendarBlank, PhTicket, PhChartBar } from '@phosphor-icons/vue'
import { consultarSalud } from '@/api/salud'
import { useSesionStore } from '@/stores/sesion'
import { rutaInicioPorRol } from '@/utils/navegacion'
import BotonBase from '@/components/ui/BotonBase.vue'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'

// "Crear cuenta" es solo para invitados (/registro redirige al inicio si hay sesión):
// con sesión se ofrece ir a la pantalla principal de su rol
const sesion = useSesionStore()
const accion_secundaria = computed(() => {
  const usuario = sesion.autenticado ? sesion.usuario : null
  if (!usuario) return { etiqueta: 'Crear cuenta', ruta: '/registro' }
  const ruta = rutaInicioPorRol(usuario.rol)
  return ruta === '/eventos'
    ? { etiqueta: 'Mis entradas', ruta: '/mis-entradas' }
    : { etiqueta: 'Ir a mi panel', ruta }
})

type EstadoApi = 'consultando' | 'conectada' | 'sin-base-datos' | 'sin-conexion'
const estado_api = ref<EstadoApi>('consultando')
// Solo en desarrollo: indica si el proxy apunta a Render o al backend local
const nombre_api = import.meta.env.VITE_NOMBRE_API

// Render apaga el servicio gratuito por inactividad: la primera petición puede tardar ~50 s.
onMounted(async () => {
  try {
    const salud = await consultarSalud()
    estado_api.value = salud.baseDatos === 'conectada' ? 'conectada' : 'sin-base-datos'
  } catch {
    estado_api.value = 'sin-conexion'
  }
})

const textos_estado: Record<EstadoApi, { tono: 'neutro' | 'verde' | 'amarillo' | 'rojo'; texto: string }> = {
  consultando: { tono: 'neutro', texto: 'Conectando con el API' },
  conectada: { tono: 'verde', texto: 'API en línea' },
  'sin-base-datos': { tono: 'amarillo', texto: 'API sin base de datos' },
  'sin-conexion': { tono: 'rojo', texto: 'API sin conexión' },
}

const pilares = [
  {
    icono: PhCalendarBlank,
    titulo: 'Para quien organiza',
    texto: 'Crea el evento, define cupo y precio, y publícalo cuando esté listo. Cancela si cambian los planes.',
  },
  {
    icono: PhTicket,
    titulo: 'Para quien asiste',
    texto: 'Reserva tu espacio y recibe una entrada con código QR que se valida una sola vez en la puerta.',
  },
  {
    icono: PhChartBar,
    titulo: 'Con datos reales',
    texto: 'Ocupación, reservaciones por día y próximos eventos calculados directamente desde la base de datos.',
  },
]
</script>

<template>
  <section class="relative overflow-hidden">
    <div
      class="pointer-events-none absolute inset-0 opacity-60"
      style="background: radial-gradient(60rem 30rem at 85% -10%, #f3efe6, transparent 70%)"
      aria-hidden="true"
    />
    <div class="contenedor relative py-24 sm:py-32">
      <InsigniaEstado :tono="textos_estado[estado_api].tono">
        {{ textos_estado[estado_api].texto }}<template v-if="nombre_api"> · {{ nombre_api }}</template>
      </InsigniaEstado>
      <h1 class="titulo_editorial mt-6 max-w-3xl text-5xl sm:text-7xl">
        Eventos que se reservan sin filas ni hojas de cálculo.
      </h1>
      <p class="mt-6 max-w-xl text-lg text-tenue">
        Publica tu evento, controla el cupo en tiempo real y entrega entradas digitales con QR a cada asistente.
      </p>
      <div class="mt-10 flex flex-wrap gap-3">
        <BotonBase a="/eventos">
          Explorar eventos
          <PhArrowRight :size="16" weight="bold" aria-hidden="true" />
        </BotonBase>
        <BotonBase variante="secundario" :a="accion_secundaria.ruta">{{ accion_secundaria.etiqueta }}</BotonBase>
      </div>
    </div>
  </section>

  <section class="contenedor pb-24 sm:pb-32">
    <ul class="grid gap-4 md:grid-cols-3">
      <li
        v-for="(pilar, indice) in pilares"
        :key="pilar.titulo"
        class="rounded-tarjeta border border-borde bg-superficie p-8 transition-shadow duration-200 hover:shadow-[var(--sombra_hover)]"
        :class="indice === 0 ? 'flex flex-col justify-end md:col-span-2 md:row-span-2 md:p-10' : ''"
      >
        <span class="inline-flex self-start rounded-control bg-hueso p-2 text-tinta">
          <component :is="pilar.icono" :size="20" weight="bold" />
        </span>
        <h2 class="mt-6" :class="indice === 0 ? 'titulo_editorial text-4xl' : 'text-lg font-medium'">{{ pilar.titulo }}</h2>
        <p class="mt-2 text-tenue">{{ pilar.texto }}</p>
      </li>
    </ul>
  </section>
</template>
