const NETWORKS: Record<string, { chainId: string; name: string; rpc: string; explorer: string; currency: string }> = {
  eth: {
    chainId: '0xaa36a7',
    name: 'Sepolia',
    rpc: 'https://rpc.sepolia.org',
    explorer: 'https://sepolia.etherscan.io',
    currency: 'ETH',
  },
  base: {
    chainId: '0x14a34',
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    explorer: 'https://sepolia-explorer.base.org',
    currency: 'ETH',
  },
  arb: {
    chainId: '0x66eee',
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    explorer: 'https://sepolia.arbiscan.io',
    currency: 'ETH',
  },
}

export async function switchNetwork(chainId: string): Promise<boolean> {
  const mm = (window as any)?.ethereum
  if (!mm) return false
  const net = NETWORKS[chainId]
  if (!net) return true // sol/xlm — no switch needed

  try {
    await mm.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: net.chainId }] })
    return true
  } catch (err: any) {
    // Chain not added yet — add it
    if (err.code === 4902) {
      try {
        await mm.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: net.chainId,
            chainName: net.name,
            rpcUrls: [net.rpc],
            blockExplorerUrls: [net.explorer],
            nativeCurrency: { name: net.currency, symbol: net.currency, decimals: 18 },
          }],
        })
        return true
      } catch {
        return false
      }
    }
    return false
  }
}
