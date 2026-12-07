<script setup lang="ts">
import { ref, watch } from 'vue'
import { PhArrowLeft, PhClock, PhMapPin } from '@phosphor-icons/vue'
import { obtenerEntrada } from '@/api/entradas'
import { ErrorApi } from '@/api/cliente'
import type { Entrada } from '@/api/tipos'
import { mensajeDeError } from '@/utils/errores'
import { ESTADOS_ENTRADA } from '@/utils/estados'
import { formatearFechaCorta, formatearFechaLarga, formatearHora } from '@/utils/formato'
import InsigniaEstado from '@/components/ui/InsigniaEstado.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import EstadoVacio from '@/components/ui/EstadoVacio.vue'

const props = defineProps<{ id: string }>()

const entrada = ref<Entrada | null>(null)
const cargando = ref(true)
const error = ref('')
const no_existe = ref(false)

const cargar = async () => {
  cargando.value = true
  error.value = ''
  no_existe.value = false
  try {
    entrada.value = await obtenerEntrada(props.id)
  } catch (e) {
    // El backend responde 404 también si la entrada es de otra persona (no revela que existe)
    if (e instanceof ErrorApi && (e.estado === 404 || e.estado === 400)) no_existe.value = true
    else error.value = mensajeDeError(e)
  } finally {
    cargando.value = false
  }
}

watch(() => props.id, cargar, { immediate: true })
</script>

<template>
  <section class="contenedor py-10 sm:py-14">
    <RouterLink to="/mis-entradas" class="inline-flex items-center gap-2 text-sm text-tenue hover:text-tinta">
      <PhArrowLeft :size="16" weight="bold" aria-hidden="true" />
      Mis entradas
    </RouterLink>

    <div v-if="cargando" class="mx-auto mt-8 h-[32rem] max-w-md animate-pulse rounded-tarjeta bg-hueso" aria-busy="true" />

    <EstadoVacio v-else-if="no_existe" class="mt-8" titulo="No encontramos esta entrada" descripcion="Revisa el enlace o busca la entrada en tu lista.">
      <BotonBase a="/mis-entradas">Ver mis entradas</BotonBase>
    </EstadoVacio>

    <div v-else-if="error" class="mt-8 flex flex-col items-start gap-4">
      <AvisoMensaje tipo="error">{{ error }}</AvisoMensaje>
      <BotonBase variante="secundario" @click="cargar">Reintentar</BotonBase>
    </div>

    <!-- Formato de boleto: pensado para mostrarse en el celular en la puerta del evento -->
    <article v-else-if="entrada" class="mx-auto mt-8 max-w-md overflow-hidden rounded-tarjeta border border-borde bg-superficie">
      <header class="flex flex-col gap-3 p-6">
        <InsigniaEstado class="self-start" :tono="ESTADOS_ENTRADA[entrada.estado].tono">
          {{ ESTADOS_ENTRADA[entrada.estado].texto }}
        </InsigniaEstado>
        <h1 class="titulo_editorial text-3xl">{{ entrada.evento.nombre }}</h1>
        <ul class="flex flex-col gap-1.5 text-sm text-tenue">
          <li class="flex items-center gap-2 first-letter:uppercase">
            <PhClock :size="16" weight="bold" aria-hidden="true" />
            {{ formatearFechaLarga(entrada.evento.fecha) }} · {{ formatearHora(entrada.evento.fecha) }}
          </li>
          <li class="flex items-center gap-2">
            <PhMapPin :size="16" weight="bold" aria-hidden="true" />
            {{ entrada.evento.ubicacion.direccion }}, {{ entrada.evento.ubicacion.ciudad }}
          </li>
        </ul>
      </header>

      <!-- Línea perforada del boleto -->
      <div class="relative border-t border-dashed border-borde" aria-hidden="true">
        <span class="absolute -top-3 -left-3 size-6 rounded-full border border-borde bg-lienzo" />
        <span class="absolute -top-3 -right-3 size-6 rounded-full border border-borde bg-lienzo" />
      </div>

      <div class="flex flex-col items-center gap-4 p-6">
        <template v-if="entrada.qr">
          <img
            :src="entrada.qr"
            :alt="`Código QR de la entrada para ${entrada.evento.nombre}`"
            class="size-64 [image-rendering:pixelated]"
            width="256"
            height="256"
          />
          <p class="text-center text-sm text-tenue">Muestra este código en la entrada. Solo se puede validar una vez.</p>
        </template>
        <AvisoMensaje v-else-if="entrada.estado === 'usada'" tipo="info">
          Esta entrada se usó el {{ entrada.usadaEn ? `${formatearFechaCorta(entrada.usadaEn)} a las ${formatearHora(entrada.usadaEn)}` : 'día del evento' }}.
        </AvisoMensaje>
        <AvisoMensaje v-else tipo="error">Esta entrada fue anulada porque se canceló la reservación o el evento.</AvisoMensaje>
      </div>

      <dl class="grid grid-cols-2 gap-4 border-t border-borde bg-hueso p-6 text-sm">
        <div>
          <dt class="text-xs text-tenue">Asistente</dt>
          <dd class="text-tinta">{{ entrada.asistente.nombre }}</dd>
        </div>
        <div>
          <dt class="text-xs text-tenue">Reservada</dt>
          <dd class="text-tinta">{{ formatearFechaCorta(entrada.reservadaEn) }}</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-xs text-tenue">Código</dt>
          <dd class="font-mono text-xs break-all text-tinta">{{ entrada.codigo }}</dd>
        </div>
      </dl>
    </article>
  </section>
</template>
