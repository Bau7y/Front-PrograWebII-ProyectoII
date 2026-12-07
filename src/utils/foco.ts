import { nextTick } from 'vue'

// Tras un envío con errores, lleva el foco al primer campo marcado (aria-invalid) para que
// teclado y lector de pantalla lleguen directo a lo que hay que corregir.
export const enfocarPrimerError = async (raiz: ParentNode = document) => {
  await nextTick()
  raiz.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}
