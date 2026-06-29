import { Trophy, Medal, Star, Copy } from 'lucide-react'
import { useReferral } from '../hooks/useReferral'
import type { useNovaPoints } from '../hooks/useNovaPoints'

type Nova = ReturnType<typeof useNovaPoints>

const MOCK_LEADERS = [
  { rank: 1, name: '0x1a2b…9f3e', points: 4820, streak: 14, badge: '🥇' },
  { rank: 2, name: '0x3c4d…8a1b', points: 3650, streak: 9,  badge: '🥈' },
  { rank: 3, name: '0x5e6f…7c2a', points: 2940, streak: 7,  badge: '🥉' },
  { rank: 4, name: '0x7g8h…6d3b', points: 2100, streak: 5,  badge: null },
  { rank: 5, name: '0x9i0j…5e4c', points: 1870, streak: 3,  badge: null },
  { rank: 6, name: '0xab12…4f5d', points: 1540, streak: 2,  badge: null },
  { rank: 7, name: '0xcd34…3g6e', points: 1200, streak: 1,  badge: null },
]

export function LeaderboardPage({ nova }: { nova: Nova }) {
  const referral = useReferral(nova.awardPoints)
  const [copied, setCopied] = useState(false)

  const copy = () => {
    referral.copyLink()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Insert "You" into leaderboard
  const youEntry = { rank: 8, name: 'You', points: nova.points, streak: nova.streak, badge: null, isYou: true }
  const leaders = [...MOCK_LEADERS.map(l => ({ ...l, isYou: false })), youEntry]
    .sort((a, b) => b.points - a.points)
    .map((l, i) => ({ ...l, rank: i + 1 }))

  return (
    <div className="max-w-2xl mx-auto px-4 pb-16">
      <div className="mb-8">
        <h2 className="text-2xl font-black flex items-center gap-3"><Trophy className="w-6 h-6 text-yellow-400"/> Leaderboard</h2>
        <p className="text-gray-400 text-sm mt-1">Top Nova Points earners this week</p>
      </div>

      {/* Top 3 podium */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {leaders.slice(0,3).map(l => (
          <div key={l.rank} className={`p-4 rounded-2xl text-center border ${l.isYou ? 'bg-violet-600/20 border-violet-500/30' : 'bg-[#131a2a] border-white/5'}`}>
            <p className="text-2xl mb-1">{l.badge}</p>
            <p className="text-xs font-mono text-gray-400 truncate">{l.name}</p>
            <p className="text-lg font-black text-white mt-1">{l.points.toLocaleString()}</p>
            <p className="text-xs text-violet-400">pts</p>
          </div>
        ))}
      </div>

      {/* Full list */}
      <div className="space-y-2 mb-8">
        {leaders.map(l => (
          <div key={l.rank} className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${l.isYou ? 'bg-violet-600/15 border-violet-500/30' : 'bg-[#131a2a] border-white/5 hover:border-white/10'}`}>
            <span className={`w-7 text-center font-black text-sm ${l.rank<=3?'text-yellow-400':'text-gray-500'}`}>#{l.rank}</span>
            <div className="flex-1">
              <p className={`font-semibold text-sm ${l.isYou ? 'text-violet-300' : 'text-white'}`}>{l.name}{l.isYou && ' (you)'}</p>
              <p className="text-xs text-gray-500">🔥 {l.streak} day streak</p>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-violet-400"/>
              <span className="font-black text-sm">{l.points.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Referral */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-600/15 to-cyan-600/10 border border-violet-500/20">
        <div className="flex items-center gap-2 mb-3">
          <Medal className="w-5 h-5 text-violet-400"/>
          <h3 className="font-bold">Refer friends · +100 pts each</h3>
        </div>
        <p className="text-sm text-gray-400 mb-4">{referral.refs} referrals so far · {referral.refs * 100} pts earned</p>
        <div className="flex items-center gap-2 p-3 rounded-xl bg-[#0d111c] border border-white/5 mb-3">
          <p className="flex-1 text-xs font-mono text-gray-300 truncate">{referral.referralLink}</p>
          <button onClick={copy} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold transition-colors shrink-0">
            <Copy className="w-3 h-3"/>{copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p className="text-xs text-gray-600">Your code: <span className="text-violet-400 font-mono font-bold">{referral.code}</span></p>
      </div>
    </div>
  )
}

// Need useState in this file
import { useState } from 'react'
