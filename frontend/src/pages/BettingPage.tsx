import { useState } from 'react'
import { Trophy, TrendingUp, Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { useBetting, type Match, type BetOutcome } from '../hooks/useBetting'
import type { useNovaPoints } from '../hooks/useNovaPoints'

type PointsHook = ReturnType<typeof useNovaPoints>

function MatchCard({ match, onBet }: { match: Match; onBet: (m: Match, o: BetOutcome, amt: string) => void }) {
  const [selected, setSelected] = useState<BetOutcome | null>(null)
  const [amount, setAmount] = useState('10')
  const [placed, setPlaced] = useState(false)

  const potential = selected ? (parseFloat(amount || '0') * match.odds[selected]).toFixed(2) : '0'

  const handlePlace = () => {
    if (!selected || !amount) return
    onBet(match, selected, amount)
    setPlaced(true)
  }

  return (
    <div className="p-5 rounded-2xl bg-[#131a2a] border border-white/5 hover:border-white/10 transition-colors">
      {/* Competition badge */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/20 text-violet-400 font-medium">{match.competition}</span>
        <span className="text-xs text-gray-600 ml-auto flex items-center gap-1"><Clock className="w-3 h-3"/>{match.date}</span>
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between mb-5">
        <div className="text-center flex-1">
          <div className="text-3xl mb-1">{match.homeLogo}</div>
          <p className="text-sm font-bold">{match.home}</p>
        </div>
        <div className="text-center px-4">
          <p className="text-xs text-gray-500 font-medium">VS</p>
        </div>
        <div className="text-center flex-1">
          <div className="text-3xl mb-1">{match.awayLogo}</div>
          <p className="text-sm font-bold">{match.away}</p>
        </div>
      </div>

      {/* Odds buttons */}
      {!placed ? (
        <>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {(['home','draw','away'] as BetOutcome[]).map(o => (
              <button key={o} onClick={() => setSelected(o)}
                className={`py-2.5 rounded-xl text-center transition-all border ${
                  selected === o
                    ? 'bg-violet-600 border-violet-500 shadow-lg shadow-violet-900/30'
                    : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
                }`}>
                <p className="text-xs text-gray-400 capitalize">{o === 'home' ? match.home : o === 'away' ? match.away : 'Draw'}</p>
                <p className="text-sm font-black text-white mt-0.5">{match.odds[o].toFixed(2)}</p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl bg-[#0d111c] border border-white/5">
                  <span className="text-xs text-gray-500">✦ XLM</span>
                  <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                    className="flex-1 bg-transparent text-sm font-bold text-white outline-none text-right" placeholder="10"/>
                </div>
                <div className="px-3 py-2 rounded-xl bg-white/5 text-center min-w-[80px]">
                  <p className="text-xs text-gray-500">Win</p>
                  <p className="text-sm font-black text-emerald-400">{potential} XLM</p>
                </div>
              </div>
              <button onClick={handlePlace}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 font-bold text-sm transition-all">
                Place Bet · {amount} XLM
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold">
          <Loader2 className="w-4 h-4 animate-spin"/> Bet placed · Awaiting result…
        </div>
      )}
    </div>
  )
}

export function BettingPage({ nova }: { nova: PointsHook }) {
  const betting = useBetting()

  const handleBet = (match: Match, outcome: BetOutcome, amount: string) => {
    const id = betting.placeBet(match, outcome, amount)
    nova.awardPoints(40, 'place_bet')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="w-6 h-6 text-yellow-400"/>
          <h2 className="text-2xl font-black">Sports Betting</h2>
          <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">Stellar XLM · Testnet</span>
        </div>
        <p className="text-gray-400 text-sm">Place trustless bets with XLM testnet. Smart contract holds funds — pays winner automatically.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="p-4 rounded-xl bg-[#131a2a] border border-white/5 text-center">
          <p className="text-xl font-black text-white">{betting.bets.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total Bets</p>
        </div>
        <div className="p-4 rounded-xl bg-[#131a2a] border border-emerald-500/20 text-center">
          <p className="text-xl font-black text-emerald-400">{betting.totalWon.toFixed(1)} XLM</p>
          <p className="text-xs text-gray-500 mt-1">Total Won</p>
        </div>
        <div className="p-4 rounded-xl bg-[#131a2a] border border-red-500/20 text-center">
          <p className="text-xl font-black text-red-400">{betting.totalLost.toFixed(1)} XLM</p>
          <p className="text-xs text-gray-500 mt-1">Total Lost</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {([['all','All Matches'],['world_cup','🌍 World Cup'],['premier_league','⚽ Premier League']] as const).map(([val, label]) => (
          <button key={val} onClick={() => betting.setFilter(val)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              betting.filter === val ? 'bg-violet-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}>{label}</button>
        ))}
      </div>

      {/* Matches grid */}
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {betting.filteredMatches.map(match => (
          <MatchCard key={match.id} match={match} onBet={handleBet}/>
        ))}
      </div>

      {/* Bet history */}
      {betting.bets.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-violet-400"/> My Bets</h3>
          <div className="space-y-2">
            {betting.bets.map(bet => (
              <div key={bet.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#131a2a] border border-white/5">
                <div className={`shrink-0 ${bet.status==='won'?'text-emerald-400':bet.status==='lost'?'text-red-400':'text-yellow-400'}`}>
                  {bet.status==='won' ? <CheckCircle2 className="w-4 h-4"/> : bet.status==='lost' ? <XCircle className="w-4 h-4"/> : <Loader2 className="w-4 h-4 animate-spin"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{bet.matchLabel}</p>
                  <p className="text-xs text-gray-500 capitalize">{bet.outcome} · {bet.odds}x</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold">{bet.amount} XLM</p>
                  {bet.status==='won' && <p className="text-xs text-emerald-400">+{bet.potential} XLM</p>}
                  {bet.status==='lost' && <p className="text-xs text-red-400">-{bet.amount} XLM</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
