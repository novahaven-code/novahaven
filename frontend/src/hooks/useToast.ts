import { useState, useCallback } from 'react'

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  txHash?: string
  duration?: number
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const add = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    const duration = toast.type === 'loading' ? 0 : (toast.duration ?? 4000)
    setToasts(prev => [...prev, { ...toast, id }])
    if (duration > 0) {
      setTimeout(() => remove(id), duration)
    }
    return id
  }, [])

  const remove = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const success = (title: string, message?: string, txHash?: string) =>
    add({ type: 'success', title, message, txHash })

  const error = (title: string, message?: string) =>
    add({ type: 'error', title, message })

  const warning = (title: string, message?: string) =>
    add({ type: 'warning', title, message })

  const info = (title: string, message?: string) =>
    add({ type: 'info', title, message })

  const loading = (title: string, message?: string) =>
    add({ type: 'loading', title, message, duration: 0 })

  return { toasts, add, remove, success, error, warning, info, loading }
}
