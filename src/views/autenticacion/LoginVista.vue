<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import * as authApi from '@/api/auth'
import { useIngreso } from '@/composables/useIngreso'
import { enfocarPrimerError } from '@/utils/foco'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import { recolectarErrores, validarEmail } from '@/utils/validaciones'
import TarjetaAutenticacion from '@/components/autenticacion/TarjetaAutenticacion.vue'
import BotonGoogle from '@/components/autenticacion/BotonGoogle.vue'
import CampoFormulario from '@/components/ui/CampoFormulario.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'

const ruta = useRoute()
const { completar, ingresarConGoogle, error_google, cargando_google } = useIngreso()

const formulario = reactive({ email: '', contrasena: '' })
const errores = ref<Record<string, string>>({})
const error_general = ref('')
const enviando = ref(false)

const enviar = async () => {
  error_general.value = ''
  errores.value = recolectarErrores({
    email: validarEmail(formulario.email),
    contrasena: formulario.contrasena ? null : 'La contraseña es obligatoria',
  })
  if (Object.keys(errores.value).length) return void enfocarPrimerError()

  enviando.value = true
  try {
    await completar(await authApi.iniciarSesion(formulario.email.trim(), formulario.contrasena))
  } catch (error) {
    errores.value = erroresPorCampo(error)
    void enfocarPrimerError()
    error_general.value = Object.keys(errores.value).length ? '' : mensajeDeError(error)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <TarjetaAutenticacion titulo="Iniciar sesión" descripcion="Entra para reservar eventos y ver tus entradas.">
    <form class="flex flex-col gap-5" novalidate @submit.prevent="enviar">
      <AvisoMensaje v-if="error_general" tipo="error">{{ error_general }}</AvisoMensaje>
      <CampoFormulario
        v-model="formulario.email"
        etiqueta="Correo electrónico"
        tipo="email"
        autocompletar="email"
        requerido
        :error="errores.email"
      />
      <CampoFormulario
        v-model="formulario.contrasena"
        etiqueta="Contraseña"
        tipo="password"
        autocompletar="current-password"
        requerido
        :error="errores.contrasena"
      />
      <RouterLink to="/recuperar-contrasena" class="-mt-2 self-end text-sm text-tenue underline-offset-4 hover:text-tinta hover:underline">
        ¿Olvidaste tu contraseña?
      </RouterLink>
      <BotonBase tipo="submit" :cargando="enviando">Iniciar sesión</BotonBase>
    </form>

    <div class="my-6 flex items-center gap-3 text-xs text-tenue" aria-hidden="true">
      <span class="h-px flex-1 bg-borde" />o<span class="h-px flex-1 bg-borde" />
    </div>

    <BotonGoogle texto="signin_with" @credencial="ingresarConGoogle" />
    <p v-if="cargando_google" class="mt-3 text-center text-sm text-tenue" role="status">Validando con Google…</p>
    <AvisoMensaje v-if="error_google" class="mt-4" tipo="error">{{ error_google }}</AvisoMensaje>

    <template #pie>
      ¿No tienes cuenta?
      <RouterLink :to="{ path: '/registro', query: ruta.query }" class="font-medium text-tinta underline-offset-4 hover:underline">
        Crear cuenta
      </RouterLink>
    </template>
  </TarjetaAutenticacion>
</template>
