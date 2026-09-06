'use client'

import { useCallback, useEffect, useState } from 'react'
import { apiGet } from '@/lib/client'

interface Result<T> {
  key: string
  data: T | null
  error: string | null
}

/**
 * Carrega um endpoint do painel e recarrega quando a query de filtros muda.
 * O estado de carregamento é derivado da chave da requisição — nada de
 * setState síncrono dentro do efeito.
 */
export function useApi<T>(path: string | null) {
  const [nonce, setNonce] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)

  const key = `${path ?? ''}#${nonce}`
  const reload = useCallback(() => setNonce((value) => value + 1), [])

  useEffect(() => {
    if (!path) return
    let cancelled = false

    apiGet<T>(path)
      .then((data) => {
        if (!cancelled) setResult({ key, data, error: null })
      })
      .catch((error: Error) => {
        if (!cancelled) setResult({ key, data: null, error: error.message })
      })

    return () => {
      cancelled = true
    }
  }, [path, key])

  const settled = result?.key === key

  return {
    // Mantém os dados anteriores na tela enquanto o novo período carrega.
    data: result?.data ?? null,
    loading: Boolean(path) && !settled,
    error: settled ? result.error : null,
    reload,
  }
}
