import { onBeforeUnmount, ref, watch } from 'vue'

// `texto` cambia con cada tecla; `aplicado` solo después de una pausa. Las consultas se hacen con `aplicado`
export const useBusquedaDiferida = (inicial = '', espera_ms = 400) => {
  const texto = ref(inicial)
  const aplicado = ref(inicial.trim())
  let temporizador: ReturnType<typeof setTimeout> | undefined

  watch(texto, (valor) => {
    clearTimeout(temporizador)
    temporizador = setTimeout(() => (aplicado.value = valor.trim()), espera_ms)
  })
  onBeforeUnmount(() => clearTimeout(temporizador))

  return { texto, aplicado }
}
