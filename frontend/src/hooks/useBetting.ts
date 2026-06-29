import { useState, useCallback } from 'react'

export type BetOutcome = 'home' | 'draw' | 'away'
export type BetStatus = 'open' | 'pending' | 'won' | 'lost' | 'refunded'

export interface Match {
  id: string
  home: string
  away: string
  homeLogo: string
  awayLogo: string
  date: string
  competition: string
  status: 'upcoming' | 'live' | 'finished'
  homeScore?: number
  awayScore?: number
  odds: { home: number; draw: number; away: number }
}

export interface Bet {
  id: string
  matchId: string
  matchLabel: string
  outcome: BetOutcome
  amount: string // XLM
  odds: number
  potential: string
  status: BetStatus
  timestamp: number
}

export const MATCHES: Match[] = [
  {
    id: 'wc1', home: 'Brazil', away: 'Argentina', homeLogo: '🇧🇷', awayLogo: '🇦🇷',
    date: '2025-07-15', competition: 'World Cup 2026 Qualifier',
    status: 'upcoming', odds: { home: 2.1, draw: 3.2, away: 3.5 },
  },
  {
    id: 'wc2', home: 'France', away: 'England', homeLogo: '🇫🇷', awayLogo: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    date: '2025-07-16', competition: 'World Cup 2026 Qualifier',
    status: 'upcoming', odds: { home: 2.4, draw: 3.1, away: 2.9 },
  },
  {
    id: 'wc3', home: 'Germany', away: 'Spain', homeLogo: '🇩🇪', awayLogo: '🇪🇸',
    date: '2025-07-17', competition: 'World Cup 2026 Qualifier',
    status: 'upcoming', odds: { home: 2.8, draw: 3.0, away: 2.5 },
  },
  {
    id: 'wc4', home: 'Portugal', away: 'Netherlands', homeLogo: '🇵🇹', awayLogo: '🇳🇱',
    date: '2025-07-18', competition: 'World Cup 2026 Qualifier',
    status: 'upcoming', odds: { home: 2.2, draw: 3.3, away: 3.1 },
  },
  {
    id: 'pl1', home: 'Man City', away: 'Arsenal', homeLogo: '🔵', awayLogo: '🔴',
    date: '2025-08-02', competition: 'Premier League 25/26',
    status: 'upcoming', odds: { home: 1.9, draw: 3.5, away: 4.0 },
  },
  {
    id: 'pl2', home: 'Liverpool', away: 'Chelsea', homeLogo: '🔴', awayLogo: '🔵',
    date: '2025-08-03', competition: 'Premier League 25/26',
    status: 'upcoming', odds: { home: 2.1, draw: 3.2, away: 3.4 },
  },
]

const KEY = 'novahaven_bets'
function loadBets(): Bet[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}
function saveBets(bets: Bet[]) { localStorage.setItem(KEY, JSON.stringify(bets)) }

export function useBetting() {
  const [bets, setBets] = useState<Bet[]>(loadBets)
  const [filter, setFilter] = useState<'all' | 'world_cup' | 'premier_league'>('all')

  const placeBet = useCallback((match: Match, outcome: BetOutcome, amount: string) => {
    const odds = match.odds[outcome]
    const potential = (parseFloat(amount) * odds).toFixed(2)
    const bet: Bet = {
      id: Math.random().toString(36).slice(2),
      matchId: match.id,
      matchLabel: `${match.home} vs ${match.away}`,
      outcome, amount, odds, potential,
      status: 'pending',
      timestamp: Date.now(),
    }
    setBets(prev => {
      const next = [bet, ...prev]
      saveBets(next)
      return next
    })
    // Simulate result after 3s (testnet demo)
    setTimeout(() => {
      setBets(prev => {
        const next = prev.map(b => b.id === bet.id
          ? { ...b, status: Math.random() > 0.45 ? 'won' : 'lost' as BetStatus }
          : b)
        saveBets(next)
        return next
      })
    }, 3000)
    return bet.id
  }, [])

  const filteredMatches = MATCHES.filter(m => {
    if (filter === 'world_cup') return m.competition.includes('World Cup')
    if (filter === 'premier_league') return m.competition.includes('Premier')
    return true
  })

  const totalWon  = bets.filter(b => b.status === 'won').reduce((s, b) => s + parseFloat(b.potential), 0)
  const totalLost = bets.filter(b => b.status === 'lost').reduce((s, b) => s + parseFloat(b.amount), 0)

  return { bets, placeBet, filteredMatches, filter, setFilter, totalWon, totalLost }
}
