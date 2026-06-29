import { useState, useEffect } from 'react'

export type Balances = Record<string, string>

const ETH_RPC = 'https://rpc.sepolia.org'

async function getEthBalance(address: string): Promise<string> {
  try {
    const res = await fetch(ETH_RPC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc:'2.0', method:'eth_getBalance', params:[address,'latest'], id:1 })
    })
    const { result } = await res.json()
    const wei = parseInt(result, 16)
    return (wei / 1e18).toFixed(4)
  } catch { return '0.0000' }
}

async function getSolBalance(address: string): Promise<string> {
  try {
    const res = await fetch('https://api.devnet.solana.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc:'2.0', method:'getBalance', params:[address], id:1 })
    })
    const { result } = await res.json()
    return (result.value / 1e9).toFixed(4)
  } catch { return '0.0000' }
}

export function useBalances(ethAddress: string|null, solAddress: string|null) {
  const [balances, setBalances] = useState<Balances>({})

  useEffect(() => {
    if (!ethAddress && !solAddress) return
    const load = async () => {
      const updates: Balances = {}
      if (ethAddress) {
        const b = await getEthBalance(ethAddress)
        updates.eth = b; updates.base = b; updates.arb = b
      }
      if (solAddress) {
        updates.sol = await getSolBalance(solAddress)
      }
      setBalances(prev => ({ ...prev, ...updates }))
    }
    load()
    const t = setInterval(load, 30_000)
    return () => clearInterval(t)
  }, [ethAddress, solAddress])

  return balances
}
