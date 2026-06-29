import { useState, useEffect } from 'react'

const IDS: Record<string, string> = {
  eth: 'ethereum', base: 'ethereum', arb: 'ethereum',
  sol: 'solana', xlm: 'stellar'
}

export type Prices = Record<string, number>

export function usePrices() {
  const [prices, setPrices] = useState<Prices>({})
  const [loading, setLoading] = useState(true)

  const fetch_ = async () => {
    try {
      const ids = [...new Set(Object.values(IDS))].join(',')
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`,
        { headers: { Accept: 'application/json' } }
      )
      const data = await res.json()
      const out: Prices = {}
      Object.entries(IDS).forEach(([chain, id]) => {
        out[chain] = data[id]?.usd ?? 0
      })
      setPrices(out)
    } catch { /* silent fail — testnet, prices are indicative */ }
    finally { setLoading(false) }
  }

  useEffect(() => {
    fetch_()
    const interval = setInterval(fetch_, 60_000) // refresh every minute
    return () => clearInterval(interval)
  }, [])

  const usd = (chainId: string, amount: string) => {
    const p = prices[chainId]
    if (!p || !amount || isNaN(parseFloat(amount))) return null
    return (parseFloat(amount) * p).toFixed(2)
  }

  return { prices, loading, usd }
}
