import { useState, useCallback } from 'react'

export type TxStatus = 'pending' | 'completed' | 'refunded' | 'failed'

export interface TxRecord {
  id: string
  fromChain: string
  toChain: string
  fromSymbol: string
  toSymbol: string
  fromAmount: string
  toAmount: string
  status: TxStatus
  timestamp: number
  txHash?: string
  refundDeadline: number // unix ms
}

const STORAGE_KEY = 'novahaven_tx_history'

function load(): TxRecord[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}

function save(txs: TxRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(txs))
}

export function useTxHistory() {
  const [txs, setTxs] = useState<TxRecord[]>(load)

  const addTx = useCallback((tx: Omit<TxRecord, 'id' | 'timestamp' | 'refundDeadline'>) => {
    const record: TxRecord = {
      ...tx,
      id: Math.random().toString(36).slice(2),
      timestamp: Date.now(),
      refundDeadline: Date.now() + 24 * 60 * 60 * 1000, // 24h
    }
    setTxs(prev => {
      const next = [record, ...prev].slice(0, 50)
      save(next)
      return next
    })
    return record.id
  }, [])

  const updateTx = useCallback((id: string, update: Partial<TxRecord>) => {
    setTxs(prev => {
      const next = prev.map(t => t.id === id ? { ...t, ...update } : t)
      save(next)
      return next
    })
  }, [])

  const clearAll = useCallback(() => {
    setTxs([])
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return { txs, addTx, updateTx, clearAll }
}
