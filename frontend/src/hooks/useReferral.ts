import { useState, useCallback } from 'react'

const KEY = 'novahaven_referral'

function genCode() {
  return 'NOVA-' + Math.random().toString(36).slice(2,7).toUpperCase()
}

export function useReferral(awardPoints: (n: number, q?: string) => void) {
  const [code] = useState<string>(() => {
    const stored = localStorage.getItem(KEY)
    if (stored) return JSON.parse(stored).code
    const c = genCode()
    localStorage.setItem(KEY, JSON.stringify({ code: c, refs: 0 }))
    return c
  })

  const [refs, setRefs] = useState<number>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}').refs ?? 0 } catch { return 0 }
  })

  const referralLink = `${window.location.origin}?ref=${code}`

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(referralLink)
  }, [referralLink])

  // Simulate someone using your referral link
  const simulateReferral = useCallback(() => {
    setRefs(prev => {
      const next = prev + 1
      const stored = JSON.parse(localStorage.getItem(KEY) || '{}')
      localStorage.setItem(KEY, JSON.stringify({ ...stored, refs: next }))
      awardPoints(100)
      return next
    })
  }, [awardPoints])

  return { code, refs, referralLink, copyLink, simulateReferral }
}
