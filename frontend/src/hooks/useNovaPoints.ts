import { useState, useCallback } from 'react'

export interface CheckInDay {
  date: string // YYYY-MM-DD
  points: number
}

export interface Quest {
  id: string
  title: string
  description: string
  points: number
  completed: boolean
  category: 'daily' | 'weekly' | 'onetime'
}

export interface NovaState {
  points: number
  streak: number
  lastCheckIn: string | null
  checkInHistory: CheckInDay[]
  quests: Quest[]
}

const KEY = 'novahaven_points'
const today = () => new Date().toISOString().slice(0, 10)

const DEFAULT_QUESTS: Quest[] = [
  { id: 'first_visit',   title: 'Welcome to NovaHaven', description: 'Visit the app for the first time', points: 50,  completed: true,  category: 'onetime' },
  { id: 'first_checkin', title: 'First Check-in',        description: 'Complete your first daily check-in', points: 20,  completed: false, category: 'onetime' },
  { id: 'first_swap',    title: 'First Swap',             description: 'Complete your first swap',          points: 100, completed: false, category: 'onetime' },
  { id: 'swap_base',     title: 'Base Explorer',          description: 'Swap on Base network',              points: 30,  completed: false, category: 'onetime' },
  { id: 'swap_solana',   title: 'Solana Surfer',          description: 'Swap to Solana',                    points: 30,  completed: false, category: 'onetime' },
  { id: 'streak_7',      title: '7-Day Warrior',          description: 'Check in 7 days in a row',          points: 50,  completed: false, category: 'weekly'  },
  { id: 'streak_30',     title: 'Nova Legend',            description: 'Check in 30 days in a row',         points: 200, completed: false, category: 'weekly'  },
  { id: 'place_bet',     title: 'Sports Fan',             description: 'Place your first sports bet',       points: 40,  completed: false, category: 'onetime' },
]

function load(): NovaState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...JSON.parse(raw), quests: DEFAULT_QUESTS.map(q => ({ ...q, ...JSON.parse(raw).quests?.find((s: Quest) => s.id === q.id) })) }
  } catch {}
  return { points: 50, streak: 0, lastCheckIn: null, checkInHistory: [], quests: DEFAULT_QUESTS }
}

function save(s: NovaState) { localStorage.setItem(KEY, JSON.stringify(s)) }

export function useNovaPoints() {
  const [state, setState] = useState<NovaState>(load)

  const canCheckIn = !state.lastCheckIn || state.lastCheckIn !== today()

  const checkIn = useCallback(() => {
    if (!canCheckIn) return
    setState(prev => {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
      const yStr = yesterday.toISOString().slice(0, 10)
      const newStreak = prev.lastCheckIn === yStr ? prev.streak + 1 : 1
      const bonus = newStreak % 7 === 0 ? 50 : 0
      const pts = 10 + bonus
      const next: NovaState = {
        ...prev,
        points: prev.points + pts,
        streak: newStreak,
        lastCheckIn: today(),
        checkInHistory: [...prev.checkInHistory, { date: today(), points: pts }],
        quests: prev.quests.map(q =>
          q.id === 'first_checkin' ? { ...q, completed: true } :
          q.id === 'streak_7' && newStreak >= 7 ? { ...q, completed: true } :
          q.id === 'streak_30' && newStreak >= 30 ? { ...q, completed: true } : q
        ),
      }
      save(next)
      return next
    })
  }, [canCheckIn])

  const awardPoints = useCallback((amount: number, questId?: string) => {
    setState(prev => {
      const next: NovaState = {
        ...prev,
        points: prev.points + amount,
        quests: questId ? prev.quests.map(q => q.id === questId ? { ...q, completed: true } : q) : prev.quests,
      }
      save(next)
      return next
    })
  }, [])

  // Build calendar for current month
  const getCalendar = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const days = new Date(year, month + 1, 0).getDate()
    const firstDay = new Date(year, month, 1).getDay()
    return { days, firstDay, year, month }
  }

  const isCheckedIn = (dateStr: string) =>
    state.checkInHistory.some(d => d.date === dateStr)

  return { ...state, canCheckIn, checkIn, awardPoints, getCalendar, isCheckedIn, today }
}
