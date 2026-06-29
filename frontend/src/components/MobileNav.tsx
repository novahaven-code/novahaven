import { useState } from 'react'
import { Menu, X, ArrowRightLeft, History, Star, Trophy, Wallet, Award } from 'lucide-react'

type Tab = 'swap'|'history'|'earn'|'bet'|'portfolio'|'leaderboard'

const ITEMS: { id: Tab; label: string; icon: JSX.Element }[] = [
  { id: 'swap',        label: 'Swap',        icon: <ArrowRightLeft className="w-5 h-5"/> },
  { id: 'earn',        label: 'Earn',        icon: <Star className="w-5 h-5"/> },
  { id: 'bet',         label: 'Bet',         icon: <Trophy className="w-5 h-5"/> },
  { id: 'portfolio',   label: 'Portfolio',   icon: <Wallet className="w-5 h-5"/> },
  { id: 'leaderboard', label: 'Leaderboard', icon: <Award className="w-5 h-5"/> },
  { id: 'history',     label: 'History',     icon: <History className="w-5 h-5"/> },
]

export function MobileNav({ tab, setTab, points, canCheckIn }: {
  tab: Tab; setTab: (t: Tab) => void; points: number; canCheckIn: boolean
}) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Hamburger button — only on mobile */}
      <button onClick={() => setOpen(!open)} className="md:hidden p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
        {open ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
      </button>

      {/* Drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] md:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
          <div className="absolute top-0 left-0 bottom-0 w-72 bg-[#0d111c] border-r border-white/10 p-6" onClick={e => e.stopPropagation()}>
            {/* Logo */}
            <div className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-sm font-black">N</div>
              <span className="font-black text-base tracking-widest uppercase bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">NovaHaven</span>
            </div>

            {/* Points */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20 mb-6">
              <Star className="w-4 h-4 text-violet-400"/>
              <span className="text-sm font-bold text-violet-300">{points.toLocaleString()} Nova Points</span>
              {canCheckIn && <span className="ml-auto w-2 h-2 rounded-full bg-violet-400 animate-pulse"/>}
            </div>

            {/* Nav items */}
            <nav className="space-y-1">
              {ITEMS.map(item => (
                <button key={item.id} onClick={() => { setTab(item.id); setOpen(false) }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    tab === item.id ? 'bg-violet-600/20 text-violet-300 border border-violet-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}>
                  {item.icon}{item.label}
                  {item.id === 'earn' && canCheckIn && <span className="ml-auto w-2 h-2 rounded-full bg-violet-400"/>}
                </button>
              ))}
            </nav>

            {/* Testnet badge */}
            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex items-center justify-center gap-1.5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/>
                <span className="text-xs text-emerald-400 font-medium">Testnet · Do not use real funds</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
