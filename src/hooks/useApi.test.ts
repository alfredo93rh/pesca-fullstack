import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ApiClientError } from '../api/client'
import { useApi } from './useApi'

// renderHook ejecuta un hook dentro de un componente de prueba
// y deja leer lo que devuelve en cada momento (result.current)

describe('useApi', () => {
  it('empieza cargando y después devuelve los datos', async () => {
    const fetcher = vi.fn(async () => ['zona'])
    const { result } = renderHook(() => useApi(fetcher))

    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual(['zona'])
    expect(result.current.error).toBeNull()
  })

  it('si la petición falla, devuelve el mensaje y el código del error', async () => {
    const fetcher = vi.fn(async () => {
      throw new ApiClientError(400, 'NO_MARINE_DATA', 'No hay datos marinos')
    })
    const { result } = renderHook(() => useApi(fetcher))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('No hay datos marinos')
    expect(result.current.errorCode).toBe('NO_MARINE_DATA')
    expect(result.current.data).toBeNull()
  })

  it('un error que no es de la API muestra un mensaje genérico', async () => {
    // La función se crea fuera del hook: tiene que ser estable (ver useApi.ts)
    const fetcher = async () => {
      throw new Error('detalle interno')
    }
    const { result } = renderHook(() => useApi(fetcher))
    await waitFor(() => expect(result.current.error).toBe('Ha ocurrido un error inesperado.'))
  })

  it('retry repite la petición', async () => {
    let calls = 0
    const fetcher = vi.fn(async () => {
      calls += 1
      if (calls === 1) throw new ApiClientError(0, 'NETWORK_ERROR', 'Sin conexión')
      return 'ok'
    })
    const { result } = renderHook(() => useApi(fetcher))
    await waitFor(() => expect(result.current.error).toBe('Sin conexión'))

    act(() => result.current.retry())
    expect(result.current.loading).toBe(true) // Vuelve a cargar al momento
    await waitFor(() => expect(result.current.data).toBe('ok'))
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('ignora la respuesta de una petición antigua si ya hay otra más nueva', async () => {
    // La primera petición tarda más que la segunda: su respuesta no debe aparecer
    let resolveSlow: (value: string) => void = () => {}
    const slow = () => new Promise<string>((resolve) => (resolveSlow = resolve))
    const fast = async () => 'nueva'

    const { result, rerender } = renderHook(({ fetcher }) => useApi(fetcher), {
      initialProps: { fetcher: slow },
    })
    rerender({ fetcher: fast })
    await waitFor(() => expect(result.current.data).toBe('nueva'))

    await act(async () => resolveSlow('antigua'))
    expect(result.current.data).toBe('nueva')
  })
})
