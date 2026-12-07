<script setup lang="ts">
import { ref } from 'vue'
import * as authApi from '@/api/auth'
import { mensajeDeError } from '@/utils/errores'

const props = defineProps<{ email: string }>()

const estado = ref<'inicial' | 'enviando' | 'enviado' | 'error'>('inicial')
const mensaje = ref('')

// La respuesta del backend es la misma exista o no la cuenta (no revela correos registrados)
const reenviar = async () => {
  estado.value = 'enviando'
  try {
    mensaje.value = await authApi.reenviarVerificacion(props.email)
    estado.value = 'enviado'
  } catch (error) {
    mensaje.value = mensajeDeError(error)
    estado.value = 'error'
  }
}
</script>

<template>
  <p class="text-sm" aria-live="polite">
    <template v-if="estado === 'enviado' || estado === 'error'">{{ mensaje }}</template>
    <template v-else>
      ¿No te llegó?
      <button
        type="button"
        class="font-medium underline underline-offset-4 disabled:opacity-50"
        :disabled="estado === 'enviando'"
        @click="reenviar"
      >
        {{ estado === 'enviando' ? 'Enviando…' : 'Reenviar enlace' }}
      </button>
    </template>
  </p>
</template>
