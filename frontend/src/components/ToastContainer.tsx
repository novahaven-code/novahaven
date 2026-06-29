import { X, CheckCircle2, AlertCircle, AlertTriangle, Info, Loader2, ExternalLink } from 'lucide-react'
import type { Toast } from '../hooks/useToast'

const ICONS = {
  success: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
  error:   <AlertCircle  className="w-5 h-5 text-red-400 shrink-0" />,
  warning: <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0" />,
  info:    <Info          className="w-5 h-5 text-blue-400 shrink-0" />,
  loading: <Loader2      className="w-5 h-5 text-violet-400 shrink-0 animate-spin" />,
}

const BORDERS = {
  success: 'border-emerald-500/30',
  error:   'border-red-500/30',
  warning: 'border-yellow-500/30',
  info:    'border-blue-500/30',
  loading: 'border-violet-500/30',
}

export function ToastContainer({ toasts, remove }: { toasts: Toast[]; remove: (id: string) => void }) {
  if (!toasts.length) return null
  return (
    <div className="fixed bottom-6 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full">
      {toasts.map(t => (
        <div key={t.id}
          className={`flex items-start gap-3 p-4 rounded-xl bg-[#1a2235] border ${BORDERS[t.type]} shadow-xl animate-slide-in`}>
          {ICONS[t.type]}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">{t.title}</p>
            {t.message && <p className="text-xs text-gray-400 mt-0.5">{t.message}</p>}
            {t.txHash && (
              <a href={`https://sepolia.etherscan.io/tx/${t.txHash}`} target="_blank" rel="noreferrer"
                className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 mt-1">
                View tx <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <button onClick={() => remove(t.id)} className="text-gray-500 hover:text-white transition-colors shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
