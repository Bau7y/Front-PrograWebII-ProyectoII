<script setup lang="ts">
import { ref } from 'vue'
import { PhCamera, PhCheckCircle, PhImage, PhXCircle } from '@phosphor-icons/vue'
import { validarEntrada } from '@/api/entradas'
import type { Entrada } from '@/api/tipos'
import { leerQrDeImagen, useLectorQr } from '@/composables/useLectorQr'
import { mensajeDeError } from '@/utils/errores'
import { formatearHora } from '@/utils/formato'
import BotonBase from '@/components/ui/BotonBase.vue'

type Resultado = { tipo: 'valida'; entrada: Entrada } | { tipo: 'error'; mensaje: string }

const video = ref<HTMLVideoElement>()
const resultado = ref<Resultado | null>(null)
const validando = ref(false)
const contenido_manual = ref('')
const historial = ref<{ nombre: string; evento: string; hora: string }[]>([])

const validar = async (contenido: string) => {
  const texto = contenido.trim()
  if (!texto || validando.value) return
  validando.value = true
  try {
    const entrada = await validarEntrada(texto)
    resultado.value = { tipo: 'valida', entrada }
    historial.value.unshift({
      nombre: entrada.asistente.nombre,
      evento: entrada.evento.nombre,
      hora: formatearHora(entrada.usadaEn ?? new Date().toISOString()),
    })
    contenido_manual.value = ''
  } catch (e) {
    // 400 QR inválido o alterado · 404 no existe · 403 evento ajeno · 409 ya usada, anulada o evento inactivo
    resultado.value = { tipo: 'error', mensaje: mensajeDeError(e) }
    lector.reiniciarUltimo()
  } finally {
    validando.value = false
  }
}

const lector = useLectorQr(video, validar)

const error_foto = ref('')
const alElegirFoto = async (evento: Event) => {
  const entrada = evento.target as HTMLInputElement
  const archivo = entrada.files?.[0]
  entrada.value = ''
  if (!archivo) return
  error_foto.value = ''
  const contenido = await leerQrDeImagen(archivo).catch(() => null)
  if (contenido) await validar(contenido)
  else error_foto.value = 'No se encontró un código QR en la imagen.'
}
</script>

<template>
  <section class="contenedor py-12 sm:py-16">
    <header class="flex flex-col gap-3">
      <h1 class="titulo_editorial text-5xl">Validar entradas</h1>
      <p class="max-w-xl text-tenue">
        Escanea el QR de la entrada. Cada entrada se marca como usada al validarla y no se puede volver a usar.
      </p>
    </header>

    <div class="mt-10 grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div class="flex flex-col gap-4">
        <div class="relative aspect-[4/3] overflow-hidden rounded-tarjeta border border-borde bg-tinta">
          <video ref="video" class="size-full object-cover" muted playsinline aria-label="Vista de la cámara" />
          <div v-if="!lector.activo.value" class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-hueso p-6 text-center">
            <PhCamera :size="32" weight="bold" class="text-tenue" aria-hidden="true" />
            <p class="max-w-xs text-sm text-tenue">La cámara se usa solo en este navegador; las imágenes no se envían a ningún servidor.</p>
            <BotonBase @click="lector.iniciar">Activar cámara</BotonBase>
          </div>
          <div v-else class="pointer-events-none absolute inset-[18%] rounded-tarjeta border-2 border-white/80" aria-hidden="true" />
        </div>
        <p v-if="lector.error.value" class="text-sm text-rojo-texto" role="alert">{{ lector.error.value }}</p>
        <div class="flex flex-wrap items-center gap-3">
          <BotonBase v-if="lector.activo.value" variante="secundario" @click="lector.detener">Detener cámara</BotonBase>
          <label
            class="inline-flex cursor-pointer items-center gap-2 rounded-control border border-borde bg-superficie px-4 py-2 text-sm font-medium text-tinta hover:bg-hueso has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-tinta"
          >
            <PhImage :size="16" weight="bold" aria-hidden="true" />
            Subir foto del QR
            <input type="file" accept="image/*" class="sr-only" @change="alElegirFoto" />
          </label>
        </div>
        <p v-if="error_foto" class="text-sm text-rojo-texto" role="alert">{{ error_foto }}</p>

        <form class="flex flex-col gap-2" @submit.prevent="validar(contenido_manual)">
          <label for="contenido-qr" class="text-sm font-medium text-tinta">Contenido del QR</label>
          <p class="text-xs text-tenue">Para lectores externos que escriben el texto del QR. No es el código que aparece debajo del QR.</p>
          <div class="flex gap-2">
            <input
              id="contenido-qr"
              v-model="contenido_manual"
              type="text"
              maxlength="200"
              autocomplete="off"
              class="min-w-0 flex-1 rounded-control border border-borde bg-superficie px-3 py-2 font-mono text-sm text-tinta outline-none focus:border-tinta focus:ring-1 focus:ring-tinta"
            />
            <BotonBase tipo="submit" :cargando="validando" :deshabilitado="!contenido_manual.trim()">Validar</BotonBase>
          </div>
        </form>
      </div>

      <aside class="flex flex-col gap-4">
        <div aria-live="assertive">
          <div v-if="validando" class="rounded-tarjeta border border-borde bg-superficie p-6 text-sm text-tenue">Validando…</div>
          <div v-else-if="resultado?.tipo === 'valida'" class="flex flex-col gap-2 rounded-tarjeta bg-verde-fondo p-6 text-verde-texto">
            <PhCheckCircle :size="32" weight="fill" aria-hidden="true" />
            <p class="text-lg font-medium">Entrada válida</p>
            <p class="text-sm">{{ resultado.entrada.asistente.nombre }} · {{ resultado.entrada.evento.nombre }}</p>
            <p class="text-xs">Marcada como usada. Puede ingresar.</p>
          </div>
          <div v-else-if="resultado?.tipo === 'error'" class="flex flex-col gap-2 rounded-tarjeta bg-rojo-fondo p-6 text-rojo-texto">
            <PhXCircle :size="32" weight="fill" aria-hidden="true" />
            <p class="text-lg font-medium">No se puede ingresar</p>
            <p class="text-sm">{{ resultado.mensaje }}</p>
          </div>
          <div v-else class="rounded-tarjeta border border-dashed border-borde p-6 text-sm text-tenue">El resultado aparecerá aquí.</div>
        </div>

        <div v-if="historial.length" class="rounded-tarjeta border border-borde bg-superficie p-5">
          <h2 class="text-sm font-medium text-tinta">Validadas en esta sesión ({{ historial.length }})</h2>
          <ul class="mt-3 flex flex-col divide-y divide-borde text-sm">
            <li v-for="(registro, indice) in historial" :key="indice" class="flex justify-between gap-3 py-2">
              <span class="truncate">{{ registro.nombre }}</span>
              <span class="shrink-0 font-mono text-xs text-tenue">{{ registro.hora }}</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </section>
</template>
