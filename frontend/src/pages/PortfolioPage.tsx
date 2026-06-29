import { ExternalLink, Wallet, TrendingUp } from 'lucide-react'

const FAUCETS = [
  { name: 'Sepolia ETH', url: 'https://sepoliafaucet.com', icon: '⟠', color: 'text-blue-400' },
  { name: 'Base Sepolia', url: 'https://faucet.quicknode.com/base/sepolia', icon: '🔵', color: 'text-blue-400' },
  { name: 'Arbitrum Sepolia', url: 'https://faucet.quicknode.com/arbitrum/sepolia', icon: '🔷', color: 'text-sky-400' },
  { name: 'Solana Devnet', url: 'https://faucet.solana.com', icon: '◎', color: 'text-violet-400' },
  { name: 'Stellar Testnet', url: 'https://laboratory.stellar.org/#account-creator', icon: '✦', color: 'text-cyan-400' },
]

interface Props {
  ethAddress: string | null
  solAddress: string | null
  xlmAddress: string | null
  balances: Record<string, string>
  prices: Record<string, number>
}

export function PortfolioPage({ ethAddress, solAddress, xlmAddress, balances, prices }: Props) {
  const wallets = [
    { id: 'eth', label: 'Ethereum (Sepolia)', icon: '⟠', address: ethAddress, color: 'text-blue-400', border: 'border-blue-500/20', bg: 'bg-blue-500/10' },
    { id: 'sol', label: 'Solana (Devnet)', icon: '◎', address: solAddress, color: 'text-violet-400', border: 'border-violet-500/20', bg: 'bg-violet-500/10' },
    { id: 'xlm', label: 'Stellar (Testnet)', icon: '✦', address: xlmAddress, color: 'text-cyan-400', border: 'border-cyan-500/20', bg: 'bg-cyan-500/10' },
  ]

  const totalUsd = wallets.reduce((sum, w) => {
    const bal = parseFloat(balances[w.id] || '0')
    const price = prices[w.id] || 0
    return sum + bal * price
  }, 0)

  return (
    <div className="max-w-2xl mx-auto px-4 pb-16">
      <div className="mb-8">
        <h2 className="text-2xl font-black flex items-center gap-3"><Wallet className="w-6 h-6 text-violet-400"/> Portfolio</h2>
        <p className="text-gray-400 text-sm mt-1">Your testnet wallet balances</p>
      </div>

      {/* Total */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-600/20 to-cyan-600/10 border border-violet-500/20 mb-6">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Total Balance</p>
        <p className="text-4xl font-black">${totalUsd.toFixed(2)} <span className="text-gray-500 text-lg">USD</span></p>
        <p className="text-xs text-gray-500 mt-1">Testnet values · indicative only</p>
      </div>

      {/* Wallet cards */}
      <div className="space-y-3 mb-8">
        {wallets.map(wallet => {
          const bal = balances[wallet.id]
          const price = prices[wallet.id] || 0
          const usdVal = bal ? (parseFloat(bal) * price).toFixed(2) : '0.00'
          return (
            <div key={wallet.id} className={`p-5 rounded-xl border ${wallet.border} ${wallet.bg}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{wallet.icon}</span>
                  <div>
                    <p className={`font-bold text-sm ${wallet.color}`}>{wallet.label}</p>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">
                      {wallet.address ? wallet.address.slice(0,8)+'…'+wallet.address.slice(-6) : 'Not connected'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-white">{bal ?? '—'}</p>
                  <p className="text-xs text-gray-500">${usdVal}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Faucets */}
      <div className="p-5 rounded-2xl bg-[#131a2a] border border-white/5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-yellow-400"/>
          <h3 className="font-bold text-sm">Need testnet tokens?</h3>
        </div>
        <div className="space-y-2">
          {FAUCETS.map(f => (
            <a key={f.name} href={f.url} target="_blank" rel="noreferrer"
              className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group">
              <div className="flex items-center gap-3">
                <span className="text-lg">{f.icon}</span>
                <span className={`text-sm font-medium ${f.color}`}>{f.name} Faucet</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-300 transition-colors"/>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
