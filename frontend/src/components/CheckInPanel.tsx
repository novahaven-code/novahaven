import { Flame, Star, CheckCircle2, Lock, Calendar } from 'lucide-react'
import type { useNovaPoints } from '../hooks/useNovaPoints'

type Props = ReturnType<typeof useNovaPoints>

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export function CheckInPanel(props: Props) {
  const { points, streak, canCheckIn, checkIn, getCalendar, isCheckedIn, quests, lastCheckIn } = props
  const { days, firstDay, year, month } = getCalendar()
  const todayStr = new Date().toISOString().slice(0,10)

  const blanks = Array(firstDay).fill(null)
  const allDays = [...blanks, ...Array.from({ length: days }, (_, i) => {
    const d = String(i + 1).padStart(2, '0')
    const m = String(month + 1).padStart(2, '0')
    return `${year}-${m}-${d}`
  })]

  return (
    <div className="space-y-4">
      {/* Points header */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-600/20 to-cyan-600/10 border border-violet-500/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider">Nova Points</p>
            <p className="text-3xl font-black text-white mt-1">{points.toLocaleString()} <span className="text-violet-400 text-lg">pts</span></p>
          </div>
          <div className="text-center">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/20 border border-orange-500/30">
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-orange-400 font-bold">{streak} day streak</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">{streak % 7 === 0 && streak > 0 ? '🎉 Bonus week!' : `${7 - (streak % 7)} days to bonus`}</p>
          </div>
        </div>

        {/* Check-in button */}
        <button
          onClick={checkIn}
          disabled={!canCheckIn}
          className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
            canCheckIn
              ? 'bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 shadow-lg shadow-violet-900/30 cursor-pointer'
              : 'bg-white/5 text-gray-500 cursor-not-allowed'
          }`}
        >
          {canCheckIn ? '✅ Check In Today (+10 pts)' : `✓ Checked in today · Come back tomorrow`}
        </button>
      </div>

      {/* Calendar */}
      <div className="p-4 rounded-2xl bg-[#131a2a] border border-white/5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-violet-400" />
          <span className="text-sm font-semibold">{MONTH_NAMES[month]} {year}</span>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['S','M','T','W','T','F','S'].map((d,i) => (
            <div key={i} className="text-center text-xs text-gray-600 font-medium py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {allDays.map((dateStr, i) => {
            if (!dateStr) return <div key={i} />
            const day = parseInt(dateStr.slice(8))
            const checked = isCheckedIn(dateStr)
            const isToday = dateStr === todayStr
            const future = dateStr > todayStr
            return (
              <div key={dateStr}
                className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium transition-all ${
                  checked ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/30' :
                  isToday ? 'bg-white/10 text-white ring-1 ring-violet-500' :
                  future ? 'text-gray-700' : 'text-gray-500'
                }`}>
                {checked ? '✓' : day}
              </div>
            )
          })}
        </div>
        <p className="text-xs text-gray-600 mt-3 text-center">7-day streak = +50 bonus points</p>
      </div>

      {/* Quests */}
      <div className="p-4 rounded-2xl bg-[#131a2a] border border-white/5">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-4 h-4 text-yellow-400" />
          <span className="text-sm font-semibold">Quests</span>
          <span className="ml-auto text-xs text-gray-500">{quests.filter(q=>q.completed).length}/{quests.length} done</span>
        </div>
        <div className="space-y-2">
          {quests.map(q => (
            <div key={q.id} className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${q.completed ? 'bg-violet-600/10 border border-violet-500/20' : 'bg-white/3 border border-white/5'}`}>
              <div className={`shrink-0 ${q.completed ? 'text-violet-400' : 'text-gray-600'}`}>
                {q.completed ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold ${q.completed ? 'text-white' : 'text-gray-400'}`}>{q.title}</p>
                <p className="text-xs text-gray-600 truncate">{q.description}</p>
              </div>
              <span className={`text-xs font-bold shrink-0 ${q.completed ? 'text-violet-400' : 'text-gray-600'}`}>+{q.points}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
