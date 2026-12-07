<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { cargarGoogleIdentity } from '@/utils/googleIdentity'

const props = withDefaults(defineProps<{ texto?: 'signin_with' | 'signup_with' | 'continue_with' }>(), {
  texto: 'continue_with',
})
const emit = defineEmits<{ credencial: [valor: string] }>()

const contenedor = ref<HTMLDivElement>()
const no_disponible = ref(false)
const client_id = import.meta.env.VITE_GOOGLE_CLIENT_ID

// Google Identity Services dibuja su propio botón (iframe) y entrega un ID token (JWT)
// en `credential`. Ese token se envía tal cual a POST /api/auth/google y el backend lo
// verifica con google-auth-library contra GOOGLE_CLIENT_ID.
onMounted(async () => {
  if (!client_id || !contenedor.value) {
    no_disponible.value = true
    return
  }
  try {
    const google = await cargarGoogleIdentity()
    google.accounts.id.initialize({
      client_id,
      callback: (respuesta) => emit('credencial', respuesta.credential),
      use_fedcm_for_prompt: false,
    })
    google.accounts.id.renderButton(contenedor.value, {
      theme: 'outline',
      size: 'large',
      text: props.texto,
      shape: 'rectangular',
      locale: 'es',
      width: contenedor.value.clientWidth || 320,
    })
  } catch {
    no_disponible.value = true
  }
})
</script>

<template>
  <div>
    <div v-show="!no_disponible" ref="contenedor" class="flex min-h-10 w-full justify-center" />
    <p v-if="no_disponible" class="text-center text-xs text-tenue">El inicio con Google no está disponible en este momento.</p>
  </div>
</template>
