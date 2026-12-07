<script setup lang="ts">
import { ref, watch } from 'vue'
import { PhDownloadSimple, PhFileText } from '@phosphor-icons/vue'
import { generarReporte } from '@/api/reportes'
import type { FormatoReporte, ReporteGenerado } from '@/api/tipos'
import { mensajeDeError } from '@/utils/errores'
import { formatearHora } from '@/utils/formato'
import SelectorSegmentado from '@/components/ui/SelectorSegmentado.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'

// Sin organizadorId: reporte de los eventos propios. Con él (solo administrador): los de ese organizador.
const props = defineProps<{ organizadorId?: string; nombreOrganizador?: string }>()

const FORMATOS: { valor: FormatoReporte; etiqueta: string }[] = [
  { valor: 'pdf', etiqueta: 'PDF' },
  { valor: 'csv', etiqueta: 'CSV' },
]

const formato = ref<FormatoReporte>('pdf')
const generando = ref(false)
const error = ref('')
const reporte = ref<ReporteGenerado | null>(null)
const vence_a = ref('')

// Un reporte generado corresponde a un formato y a un organizador: si cambian, se descarta
watch([formato, () => props.organizadorId], () => {
  reporte.value = null
  error.value = ''
})

const generar = async () => {
  generando.value = true
  error.value = ''
  reporte.value = null
  try {
    const generado = await generarReporte({ formato: formato.value, organizadorId: props.organizadorId })
    reporte.value = generado
    // La URL firmada deja de servir pasado este tiempo; se puede generar otra
    vence_a.value = formatearHora(new Date(Date.now() + generado.expiraEnSegundos * 1000).toISOString())
  } catch (e) {
    // 502: la función de reportes no respondió o falló; 403: organizador pidiendo un reporte ajeno
    error.value = mensajeDeError(e)
  } finally {
    generando.value = false
  }
}
</script>

<template>
  <section aria-labelledby="titulo-reporte" class="flex flex-col gap-4 rounded-tarjeta border border-borde bg-superficie p-6">
    <div class="flex items-start gap-3">
      <PhFileText :size="20" weight="bold" class="mt-0.5 shrink-0 text-tenue" aria-hidden="true" />
      <div class="flex flex-col gap-1">
        <h2 id="titulo-reporte" class="text-sm font-medium text-tinta">
          Reporte de eventos<template v-if="nombreOrganizador"> de {{ nombreOrganizador }}</template>
        </h2>
        <p class="text-sm text-tenue">Capacidad, reservaciones, ocupación y calificación promedio de cada evento.</p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <SelectorSegmentado v-model="formato" :opciones="FORMATOS" etiqueta="Formato del reporte" />
      <BotonBase variante="secundario" :cargando="generando" @click="generar">
        {{ generando ? 'Generando…' : 'Generar reporte' }}
      </BotonBase>
    </div>

    <AvisoMensaje v-if="error" tipo="error">{{ error }}</AvisoMensaje>

    <div v-if="reporte" class="flex flex-col gap-3" role="status">
      <p class="text-sm text-tinta">
        Reporte listo: {{ reporte.eventos }} {{ reporte.eventos === 1 ? 'evento' : 'eventos' }}.
      </p>
      <div class="flex flex-wrap items-center gap-3">
        <a
          :href="reporte.url"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-2 rounded-control bg-tinta px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-tinta-hover"
        >
          <PhDownloadSimple :size="16" weight="bold" aria-hidden="true" />
          Descargar {{ reporte.formato.toUpperCase() }}
        </a>
        <span class="text-xs text-tenue">El enlace vence a las {{ vence_a }}</span>
      </div>
    </div>
  </section>
</template>
