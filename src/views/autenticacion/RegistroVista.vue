<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import * as authApi from '@/api/auth'
import { useIngreso } from '@/composables/useIngreso'
import { enfocarPrimerError } from '@/utils/foco'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import {
  recolectarErrores,
  validarConfirmacion,
  validarContrasenaNueva,
  validarEmail,
  validarNombre,
} from '@/utils/validaciones'
import TarjetaAutenticacion from '@/components/autenticacion/TarjetaAutenticacion.vue'
import BotonGoogle from '@/components/autenticacion/BotonGoogle.vue'
import ReenviarVerificacion from '@/components/autenticacion/ReenviarVerificacion.vue'
import CampoFormulario from '@/components/ui/CampoFormulario.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'

const ruta = useRoute()
const { ingresarConGoogle, error_google, cargando_google } = useIngreso()

const formulario = reactive({ nombre: '', email: '', contrasena: '', confirmacion: '' })
const errores = ref<Record<string, string>>({})
const error_general = ref('')
const enviando = ref(false)
// El registro no inicia sesión: el backend envía un correo de verificación
const correo_registrado = ref('')

const enviar = async () => {
  error_general.value = ''
  errores.value = recolectarErrores({
    nombre: validarNombre(formulario.nombre),
    email: validarEmail(formulario.email),
    contrasena: validarContrasenaNueva(formulario.contrasena),
    confirmacion: validarConfirmacion(formulario.contrasena, formulario.confirmacion),
  })
  if (Object.keys(errores.value).length) return void enfocarPrimerError()

  enviando.value = true
  try {
    const usuario = await authApi.registrar({
      nombre: formulario.nombre.trim(),
      email: formulario.email.trim(),
      contrasena: formulario.contrasena,
    })
    correo_registrado.value = usuario.email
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
  <TarjetaAutenticacion
    v-if="correo_registrado"
    titulo="Revisa tu correo"
    :descripcion="`Te enviamos un enlace de verificación a ${correo_registrado}. Vence en 24 horas.`"
  >
    <div class="flex flex-col gap-5">
      <p class="text-sm text-tenue">
        Ya puedes iniciar sesión. Verifica tu correo para confirmar que la cuenta es tuya.
      </p>
      <BotonBase :a="{ path: '/login', query: ruta.query }">Ir a iniciar sesión</BotonBase>
      <ReenviarVerificacion :email="correo_registrado" />
    </div>
  </TarjetaAutenticacion>

  <TarjetaAutenticacion v-else titulo="Crear cuenta" descripcion="Regístrate como asistente para reservar eventos.">
    <form class="flex flex-col gap-5" novalidate @submit.prevent="enviar">
      <AvisoMensaje v-if="error_general" tipo="error">{{ error_general }}</AvisoMensaje>
      <CampoFormulario v-model="formulario.nombre" etiqueta="Nombre completo" autocompletar="name" requerido :error="errores.nombre" />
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
        autocompletar="new-password"
        requerido
        ayuda="Mínimo 8 caracteres, con letras y números."
        :error="errores.contrasena"
      />
      <CampoFormulario
        v-model="formulario.confirmacion"
        etiqueta="Confirmar contraseña"
        tipo="password"
        autocompletar="new-password"
        requerido
        :error="errores.confirmacion"
      />
      <BotonBase tipo="submit" :cargando="enviando">Crear cuenta</BotonBase>
    </form>

    <div class="my-6 flex items-center gap-3 text-xs text-tenue" aria-hidden="true">
      <span class="h-px flex-1 bg-borde" />o<span class="h-px flex-1 bg-borde" />
    </div>

    <BotonGoogle texto="signup_with" @credencial="ingresarConGoogle" />
    <p v-if="cargando_google" class="mt-3 text-center text-sm text-tenue" role="status">Validando con Google…</p>
    <AvisoMensaje v-if="error_google" class="mt-4" tipo="error">{{ error_google }}</AvisoMensaje>

    <template #pie>
      ¿Ya tienes cuenta?
      <RouterLink :to="{ path: '/login', query: ruta.query }" class="font-medium text-tinta underline-offset-4 hover:underline">
        Iniciar sesión
      </RouterLink>
    </template>
  </TarjetaAutenticacion>
</template>
