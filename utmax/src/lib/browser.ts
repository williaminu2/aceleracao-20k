'use client'

import { useCallback, useSyncExternalStore } from 'react'

const noop = () => () => {}

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

/** Origem da página, lida sem quebrar a hidratação (no servidor devolve ''). */
export function useOrigin() {
  return useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => '',
  )
}

/**
 * Lê uma chave do localStorage como fonte externa: o servidor renderiza sem
 * valor e o cliente atualiza depois da hidratação, sem setState em efeito.
 */
export function useStored(key: string) {
  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  }, [key])

  return useSyncExternalStore(subscribeStorage, getSnapshot, () => null)
}

export function writeStored(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* modo privado ou storage bloqueado */
  }
}
