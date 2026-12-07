<script setup lang="ts">
import { computed, ref, useId } from 'vue'

// Atributos extra (min, max, step, maxlength...) van al <input>, no al contenedor
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    etiqueta: string
    tipo?: 'text' | 'email' | 'password' | 'number' | 'datetime-local'
    error?: string
    ayuda?: string
    autocompletar?: string
    requerido?: boolean
  }>(),
  { tipo: 'text' },
)

const valor = defineModel<string>({ required: true })

const id = useId()
const id_mensaje = `${id}-mensaje`
const visible = ref(false)

// Correo y contraseña: sin corrector ni mayúscula automática (el teclado móvil la agrega)
const sin_corrector = computed(() => props.tipo === 'email' || props.tipo === 'password')
const tipo_efectivo = computed(() => (props.tipo === 'password' && visible.value ? 'text' : props.tipo))
const mensaje = computed(() => props.error ?? props.ayuda)
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-tinta">{{ etiqueta }}</label>
    <div class="relative">
      <input
        v-bind="$attrs"
        :id="id"
        v-model="valor"
        :type="tipo_efectivo"
        :autocomplete="autocompletar"
        :spellcheck="sin_corrector ? false : undefined"
        :autocapitalize="sin_corrector ? 'off' : undefined"
        :required="requerido"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="mensaje ? id_mensaje : undefined"
        class="w-full rounded-control border bg-superficie px-3 py-2.5 text-tinta transition-colors outline-none placeholder:text-tenue focus:border-tinta focus:ring-1 focus:ring-tinta"
        :class="[error ? 'border-rojo-texto' : 'border-borde', tipo === 'password' ? 'pr-20' : '']"
      />
      <button
        v-if="tipo === 'password'"
        type="button"
        class="absolute inset-y-0 right-0 px-3 text-xs font-medium text-tenue hover:text-tinta"
        :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        {{ visible ? 'Ocultar' : 'Mostrar' }}
      </button>
    </div>
    <p v-if="mensaje" :id="id_mensaje" class="text-xs" :class="error ? 'text-rojo-texto' : 'text-tenue'">
      {{ mensaje }}
    </p>
  </div>
</template>
