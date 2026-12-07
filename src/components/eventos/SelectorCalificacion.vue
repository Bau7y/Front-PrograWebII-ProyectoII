<script setup lang="ts">
import { useId } from 'vue'
import { PhStar } from '@phosphor-icons/vue'

// Radios nativos con estrellas como apariencia: se navega con flechas y lo leen los lectores de pantalla
const valor = defineModel<number>({ required: true })
defineProps<{ error?: string }>()

const nombre = useId()
const ETIQUETAS = ['Malo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente']
</script>

<template>
  <fieldset class="flex flex-col gap-1.5">
    <legend class="mb-1.5 text-sm font-medium text-tinta">Calificación</legend>
    <div class="flex items-center gap-1">
      <label v-for="(etiqueta, indice) in ETIQUETAS" :key="etiqueta" class="cursor-pointer rounded p-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-tinta">
        <input v-model="valor" type="radio" :name="nombre" :value="indice + 1" class="sr-only" />
        <span class="sr-only">{{ indice + 1 }} de 5: {{ etiqueta }}</span>
        <PhStar
          :size="26"
          :weight="indice < valor ? 'fill' : 'bold'"
          :class="indice < valor ? 'text-amarillo-texto' : 'text-tenue/60 hover:text-tinta'"
          aria-hidden="true"
        />
      </label>
      <span v-if="valor" class="ml-2 text-sm text-tenue">{{ ETIQUETAS[valor - 1] }}</span>
    </div>
    <p v-if="error" class="text-xs text-rojo-texto">{{ error }}</p>
  </fieldset>
</template>
