import { ExternalLink, RefreshCw, CheckCircle2, Clock, XCircle, ArrowRight, Trash2 } from 'lucide-react'
import type { TxRecord, TxStatus } from '../hooks/useTxHistory'

const CHAIN_ICONS: Record<string, string> = {
  eth: '⟠', base: '🔵', arb: '🔷', sol: '◎', xlm: '✦'
}

const STATUS_CONFIG: Record<TxStatus, { label: string; color: string; icon: JSX.Element }> = {
  pending:   { label: 'Pending',   color: 'text-yellow-400', icon: <RefreshCw className="w-3.5 h-3.5 animate-spin" /> },
  completed: { label: 'Completed', color: 'text-emerald-400', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  refunded:  { label: 'Refunded',  color: 'text-blue-400',    icon: <RefreshCw className="w-3.5 h-3.5" /> },
  failed:    { label: 'Failed',    color: 'text-red-400',     icon: <XCircle className="w-3.5 h-3.5" /> },
}

function timeAgo(ms: number) {
  const diff = Date.now() - ms
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

function countdown(deadline: number) {
  const diff = deadline - Date.now()
  if (diff <= 0) return 'Expired'
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  return `${h}h ${m}m`
}

export function TxHistory({ txs, clearAll }: { txs: TxRecord[]; clearAll: () => void }) {
  if (txs.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 text-center">
        <Clock className="w-10 h-10 text-gray-600 mx-auto mb-3" />
        <p className="text-gray-400 font-medium">No transactions yet</p>
        <p className="text-gray-600 text-sm mt-1">Your swap history will appear here</p>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto px-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-400">{txs.length} transaction{txs.length !== 1 ? 's' : ''}</span>
        <button onClick={clearAll} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-400 transition-colors">
          <Trash2 className="w-3.5 h-3.5" /> Clear all
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {txs.map(tx => {
          const st = STATUS_CONFIG[tx.status]
          return (
            <div key={tx.id} className="p-4 rounded-xl bg-[#131a2a] border border-white/5">
              {/* Route */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">{CHAIN_ICONS[tx.fromChain]}</span>
                <div>
                  <p className="text-sm font-bold">{tx.fromAmount} {tx.fromSymbol}</p>
                  <p className="text-xs text-gray-500">{tx.fromChain.toUpperCase()}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-600 mx-1" />
                <span className="text-lg">{CHAIN_ICONS[tx.toChain]}</span>
                <div>
                  <p className="text-sm font-bold">{tx.toAmount} {tx.toSymbol}</p>
                  <p className="text-xs text-gray-500">{tx.toChain.toUpperCase()}</p>
                </div>
              </div>

              {/* Footer row */}
              <div className="flex items-center justify-between">
                <div className={`flex items-center gap-1.5 text-xs font-medium ${st.color}`}>
                  {st.icon} {st.label}
                </div>
                <div className="flex items-center gap-3">
                  {tx.status === 'pending' && (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Refund in {countdown(tx.refundDeadline)}
                    </span>
                  )}
                  {tx.txHash && (
                    <a href={`https://sepolia.etherscan.io/tx/${tx.txHash}`} target="_blank" rel="noreferrer"
                      className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
                      Tx <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <span className="text-xs text-gray-600">{timeAgo(tx.timestamp)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
