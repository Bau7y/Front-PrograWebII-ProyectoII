<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as authApi from '@/api/auth'
import { enfocarPrimerError } from '@/utils/foco'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import { recolectarErrores, validarConfirmacion, validarContrasenaNueva } from '@/utils/validaciones'
import TarjetaAutenticacion from '@/components/autenticacion/TarjetaAutenticacion.vue'
import CampoFormulario from '@/components/ui/CampoFormulario.vue'
import BotonBase from '@/components/ui/BotonBase.vue'
import AvisoMensaje from '@/components/ui/AvisoMensaje.vue'

const ruta = useRoute()
const router = useRouter()

// Se guarda en memoria y se quita de la URL para que no quede en el historial del navegador
const token = ref(typeof ruta.query.token === 'string' ? ruta.query.token : '')
onMounted(() => router.replace({ query: {} }))

const formulario = reactive({ contrasena: '', confirmacion: '' })
const errores = ref<Record<string, string>>({})
const error_general = ref('')
const exito = ref('')
const enviando = ref(false)

const enviar = async () => {
  error_general.value = ''
  errores.value = recolectarErrores({
    contrasena: validarContrasenaNueva(formulario.contrasena),
    confirmacion: validarConfirmacion(formulario.contrasena, formulario.confirmacion),
  })
  if (Object.keys(errores.value).length) return void enfocarPrimerError()

  enviando.value = true
  try {
    exito.value = await authApi.restablecerContrasena(token.value, formulario.contrasena)
    token.value = ''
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
  <TarjetaAutenticacion titulo="Nueva contraseña" descripcion="Crea una contraseña nueva para tu cuenta.">
    <div v-if="exito" class="flex flex-col gap-5">
      <AvisoMensaje tipo="exito">{{ exito }}</AvisoMensaje>
      <BotonBase a="/login">Iniciar sesión</BotonBase>
    </div>

    <div v-else-if="!token" class="flex flex-col gap-5">
      <AvisoMensaje tipo="error">El enlace no es válido o ya se usó.</AvisoMensaje>
      <BotonBase variante="secundario" a="/recuperar-contrasena">Solicitar un enlace nuevo</BotonBase>
    </div>

    <form v-else class="flex flex-col gap-5" novalidate @submit.prevent="enviar">
      <AvisoMensaje v-if="error_general" tipo="error">
        {{ error_general }}
        <RouterLink to="/recuperar-contrasena" class="ml-1 font-medium underline">Solicitar otro enlace</RouterLink>
      </AvisoMensaje>
      <CampoFormulario
        v-model="formulario.contrasena"
        etiqueta="Contraseña nueva"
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
      <BotonBase tipo="submit" :cargando="enviando">Guardar contraseña</BotonBase>
    </form>
  </TarjetaAutenticacion>
</template>
