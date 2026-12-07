<script setup lang="ts">
import { ref } from 'vue'
import * as authApi from '@/api/auth'
import { enfocarPrimerError } from '@/utils/foco'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import { validarEmail } from '@/utils/validaciones'
import TarjetaAutenticacion from '@/components/autenticacion/TarjetaAutenticacion.vue'
import CampoFormulario from '@/components/ui/CampoFormulario.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'

const email = ref('')
const error_campo = ref<string>()
const error_general = ref('')
const confirmacion = ref('')
const enviando = ref(false)

const enviar = async () => {
  error_general.value = ''
  error_campo.value = validarEmail(email.value) ?? undefined
  if (error_campo.value) return void enfocarPrimerError()

  enviando.value = true
  try {
    // Mensaje genérico del backend: no revela si el correo está registrado
    confirmacion.value = await authApi.solicitarRecuperacion(email.value.trim())
  } catch (error) {
    error_campo.value = erroresPorCampo(error).email
    void enfocarPrimerError()
    error_general.value = error_campo.value ? '' : mensajeDeError(error)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <TarjetaAutenticacion
    titulo="Recuperar contraseña"
    descripcion="Te enviaremos un enlace para crear una contraseña nueva. Vence en 1 hora y solo se puede usar una vez."
  >
    <div v-if="confirmacion" class="flex flex-col gap-5">
      <AvisoMensaje tipo="exito">{{ confirmacion }}</AvisoMensaje>
      <BotonBase variante="secundario" a="/login">Volver a iniciar sesión</BotonBase>
    </div>
    <form v-else class="flex flex-col gap-5" novalidate @submit.prevent="enviar">
      <AvisoMensaje v-if="error_general" tipo="error">{{ error_general }}</AvisoMensaje>
      <CampoFormulario v-model="email" etiqueta="Correo electrónico" tipo="email" autocompletar="email" requerido :error="error_campo" />
      <BotonBase tipo="submit" :cargando="enviando">Enviar enlace</BotonBase>
    </form>

    <template #pie>
      <RouterLink to="/login" class="font-medium text-tinta underline-offset-4 hover:underline">Volver a iniciar sesión</RouterLink>
    </template>
  </TarjetaAutenticacion>
</template>
