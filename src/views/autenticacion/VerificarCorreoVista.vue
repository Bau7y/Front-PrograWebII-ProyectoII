<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as authApi from '@/api/auth'
import { useSesionStore } from '@/stores/sesion'
import { mensajeDeError } from '@/utils/errores'
import TarjetaAutenticacion from '@/components/autenticacion/TarjetaAutenticacion.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'

const ruta = useRoute()
const router = useRouter()
const sesion = useSesionStore()

const estado = ref<'verificando' | 'exito' | 'error'>('verificando')
const mensaje = ref('')

onMounted(async () => {
  const token = typeof ruta.query.token === 'string' ? ruta.query.token : ''
  // El token es de un solo uso: se quita de la URL para que no quede en el historial
  await router.replace({ query: {} })

  if (!token) {
    estado.value = 'error'
    mensaje.value = 'El enlace no es válido. Solicita uno nuevo desde tu cuenta.'
    return
  }

  try {
    mensaje.value = await authApi.verificarCorreo(token)
    estado.value = 'exito'
    if (sesion.autenticado) sesion.actualizarUsuario(await authApi.obtenerUsuarioActual())
  } catch (error) {
    mensaje.value = mensajeDeError(error)
    estado.value = 'error'
  }
})
</script>

<template>
  <TarjetaAutenticacion titulo="Verificación de correo">
    <p v-if="estado === 'verificando'" class="text-tenue" role="status">Verificando tu correo…</p>
    <div v-else class="flex flex-col gap-5">
      <AvisoMensaje :tipo="estado === 'exito' ? 'exito' : 'error'">{{ mensaje }}</AvisoMensaje>
      <BotonBase v-if="sesion.autenticado" a="/">Ir al inicio</BotonBase>
      <BotonBase v-else a="/login">Iniciar sesión</BotonBase>
    </div>
  </TarjetaAutenticacion>
</template>
