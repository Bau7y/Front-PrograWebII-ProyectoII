<script setup lang="ts">
import { computed } from 'vue'

// Gráfica de barras en SVG propio: sin librería, escala al ancho del contenedor (viewBox)
// y expone los datos como tabla para lectores de pantalla.
const props = defineProps<{ datos: { fecha: string; total: number }[]; titulo: string }>()

const ANCHO = 600
const ALTO = 160
const MARGEN_INFERIOR = 22

const maximo = computed(() => Math.max(1, ...props.datos.map((d) => d.total)))
const ancho_barra = computed(() => ANCHO / Math.max(1, props.datos.length))
const total = computed(() => props.datos.reduce((suma, d) => suma + d.total, 0))

const altura = (valor: number) => ((ALTO - MARGEN_INFERIOR) * valor) / maximo.value

const formato_dia = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
// "YYYY-MM-DD" se formatea en UTC para que no se corra un día por la zona del navegador
const etiqueta = (fecha: string) => formato_dia.format(new Date(`${fecha}T00:00:00Z`))
</script>

<template>
  <figure class="flex flex-col gap-3">
    <figcaption class="flex items-baseline justify-between text-sm">
      <span class="font-medium text-tinta">{{ titulo }}</span>
      <span class="font-mono text-xs text-tenue">{{ total }} en {{ datos.length }} días</span>
    </figcaption>
    <svg :viewBox="`0 0 ${ANCHO} ${ALTO}`" class="h-40 w-full" preserveAspectRatio="none" aria-hidden="true">
      <line :x1="0" :x2="ANCHO" :y1="ALTO - MARGEN_INFERIOR" :y2="ALTO - MARGEN_INFERIOR" class="stroke-borde" stroke-width="1" />
      <g v-for="(dato, indice) in datos" :key="dato.fecha">
        <rect
          :x="indice * ancho_barra + ancho_barra * 0.18"
          :y="ALTO - MARGEN_INFERIOR - altura(dato.total)"
          :width="ancho_barra * 0.64"
          :height="altura(dato.total)"
          rx="2"
          :class="dato.total ? 'fill-tinta' : 'fill-transparent'"
        >
          <title>{{ etiqueta(dato.fecha) }}: {{ dato.total }}</title>
        </rect>
      </g>
    </svg>
    <div class="flex justify-between font-mono text-[0.6875rem] text-tenue" aria-hidden="true">
      <span>{{ datos.length ? etiqueta(datos[0]!.fecha) : '' }}</span>
      <span>{{ datos.length ? etiqueta(datos[datos.length - 1]!.fecha) : '' }}</span>
    </div>
    <!-- El sr-only va en un contenedor: aplicado a la <table>, el <caption> queda fuera del recorte y se ve -->
    <div class="sr-only">
      <table>
        <caption>{{ titulo }}</caption>
        <thead>
          <tr><th scope="col">Día</th><th scope="col">Reservaciones</th></tr>
        </thead>
        <tbody>
          <tr v-for="dato in datos.filter((d) => d.total)" :key="dato.fecha">
            <td>{{ etiqueta(dato.fecha) }}</td>
            <td>{{ dato.total }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </figure>
</template>
