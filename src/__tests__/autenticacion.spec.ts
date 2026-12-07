import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import * as authApi from '@/api/auth'
import { ErrorApi } from '@/api/cliente'
import type { Sesion } from '@/api/tipos'
import { useSesionStore } from '@/stores/sesion'
import { erroresPorCampo, mensajeDeError } from '@/utils/errores'
import { destinoSeguro } from '@/utils/redireccion'
import { validarConfirmacion, validarContrasenaNueva, validarEmail, validarNombre } from '@/utils/validaciones'
import LoginVista from '@/views/autenticacion/LoginVista.vue'

const sesion_asistente: Sesion = {
  tokenAcceso: 'token',
  usuario: {
    id: '1',
    nombre: 'Ana Mora',
    email: 'ana@correo.cr',
    rol: 'asistente',
    estado: 'activo',
    correoVerificado: true,
    creadoEn: '2026-12-01T00:00:00.000Z',
  },
}

describe('validaciones (espejo de auth.validator.js)', () => {
  it('contraseña: mínimo 8, letras y números', () => {
    expect(validarContrasenaNueva('corta1')).toMatch(/8 caracteres/)
    expect(validarContrasenaNueva('solamenteletras')).toMatch(/letras y números/)
    expect(validarContrasenaNueva('12345678')).toMatch(/letras y números/)
    expect(validarContrasenaNueva('segura2026')).toBeNull()
  })

  it('contraseña: rechaza más de 72 bytes (límite de bcrypt)', () => {
    expect(validarContrasenaNueva('ñ'.repeat(36) + 'a1')).toMatch(/demasiado larga/)
  })

  it('email, nombre y confirmación', () => {
    expect(validarEmail('')).toMatch(/obligatorio/)
    expect(validarEmail('ana@correo')).toMatch(/no es válido/)
    expect(validarEmail(' ana@correo.cr ')).toBeNull()
    expect(validarNombre(' A ')).toMatch(/al menos 2/)
    expect(validarConfirmacion('a', 'b')).toMatch(/no coinciden/)
  })
})

describe('errores del API', () => {
  it('mapea los detalles de Zod del body a errores por campo', () => {
    const error = new ErrorApi(400, {
      codigo: 'SOLICITUD_INVALIDA',
      mensaje: 'Los datos enviados no son válidos',
      detalles: [
        { origen: 'body', campo: 'email', mensaje: 'El correo electrónico no es válido' },
        { origen: 'body', campo: 'email', mensaje: 'segundo error' },
        { origen: 'query', campo: 'page', mensaje: 'ignorado' },
      ],
    })
    expect(erroresPorCampo(error)).toEqual({ email: 'El correo electrónico no es válido' })
  })

  it('usa el mensaje del backend y uno genérico si no hubo respuesta', () => {
    expect(mensajeDeError(new ErrorApi(409, { codigo: 'CONFLICTO', mensaje: 'Ya existe una cuenta' }))).toBe(
      'Ya existe una cuenta',
    )
    expect(mensajeDeError(new TypeError('Failed to fetch'))).toMatch(/No se pudo conectar/)
  })
})

describe('redirección segura', () => {
  it('acepta solo rutas internas', () => {
    expect(destinoSeguro('/eventos/1')).toBe('/eventos/1')
    expect(destinoSeguro('//malicioso.com')).toBe('/')
    expect(destinoSeguro('/\\malicioso.com')).toBe('/')
    expect(destinoSeguro('https://malicioso.com')).toBe('/')
    expect(destinoSeguro(undefined)).toBe('/')
  })
})

describe('LoginVista', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  const montar = async (ruta = '/login') => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<p>inicio</p>' } },
        { path: '/login', component: LoginVista },
        { path: '/registro', component: { template: '<p>registro</p>' } },
        { path: '/recuperar-contrasena', component: { template: '<p>recuperar</p>' } },
        { path: '/eventos/:id', component: { template: '<p>evento</p>' } },
      ],
    })
    await router.push(ruta)
    const envoltorio = mount(LoginVista, { global: { plugins: [router] }, attachTo: document.body })
    return { router, envoltorio }
  }

  it('no llama al API si faltan datos', async () => {
    const login = vi.spyOn(authApi, 'iniciarSesion')
    const { envoltorio } = await montar()

    await envoltorio.find('form').trigger('submit')

    expect(login).not.toHaveBeenCalled()
    expect(envoltorio.text()).toContain('El correo electrónico es obligatorio')
    envoltorio.unmount()
  })

  it('lleva el foco al primer campo con error', async () => {
    const { envoltorio } = await montar()

    await envoltorio.find('form').trigger('submit')
    await flushPromises()

    expect(document.activeElement).toBe(envoltorio.find('input[type="email"]').element)
    envoltorio.unmount()
  })

  it('inicia sesión, guarda la sesión y vuelve a la ruta de redirigir', async () => {
    vi.spyOn(authApi, 'iniciarSesion').mockResolvedValue(sesion_asistente)
    const { router, envoltorio } = await montar('/login?redirigir=/eventos/42')

    const [email, contrasena] = envoltorio.findAll('input')
    await email!.setValue('ana@correo.cr')
    await contrasena!.setValue('segura2026')
    await envoltorio.find('form').trigger('submit')
    await flushPromises()

    expect(authApi.iniciarSesion).toHaveBeenCalledWith('ana@correo.cr', 'segura2026')
    expect(useSesionStore().autenticado).toBe(true)
    expect(router.currentRoute.value.fullPath).toBe('/eventos/42')
    envoltorio.unmount()
  })

  it('muestra el mensaje del backend ante credenciales inválidas', async () => {
    vi.spyOn(authApi, 'iniciarSesion').mockRejectedValue(
      new ErrorApi(401, { codigo: 'NO_AUTENTICADO', mensaje: 'Correo o contraseña incorrectos' }),
    )
    const { envoltorio } = await montar()

    const [email, contrasena] = envoltorio.findAll('input')
    await email!.setValue('ana@correo.cr')
    await contrasena!.setValue('mala')
    await envoltorio.find('form').trigger('submit')
    await flushPromises()

    expect(envoltorio.find('[role="alert"]').text()).toBe('Correo o contraseña incorrectos')
    expect(useSesionStore().autenticado).toBe(false)
    envoltorio.unmount()
  })
})
