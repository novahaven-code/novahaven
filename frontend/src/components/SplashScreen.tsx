import { useEffect, useState } from 'react'

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 600)
    const t2 = setTimeout(() => setPhase('out'), 1800)
    const t3 = setTimeout(() => onDone(), 2400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <div className={`fixed inset-0 z-[200] bg-[#0d111c] flex flex-col items-center justify-center transition-opacity duration-500 ${phase === 'out' ? 'opacity-0' : 'opacity-100'}`}>
      {/* Glow */}
      <div className="absolute w-96 h-96 rounded-full bg-violet-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute w-64 h-64 rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none translate-x-20" />

      {/* Logo mark */}
      <div className={`transition-all duration-700 ${phase === 'in' ? 'scale-75 opacity-0' : 'scale-100 opacity-100'}`}>
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-2xl shadow-violet-900/50 mb-6 mx-auto">
          <span className="text-4xl font-black text-white">N</span>
        </div>

        {/* Wordmark */}
        <h1 className="text-4xl font-black tracking-[0.15em] text-center bg-gradient-to-r from-violet-400 via-white to-cyan-400 bg-clip-text text-transparent uppercase">
          NovaHaven
        </h1>

        {/* Tagline */}
        <p className={`text-center text-sm text-gray-500 mt-2 tracking-widest uppercase transition-all duration-500 delay-300 ${phase === 'in' ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
          Cross-chain, trustlessly
        </p>
      </div>

      {/* Loading bar */}
      <div className={`absolute bottom-12 w-32 h-0.5 bg-white/5 rounded-full overflow-hidden transition-opacity duration-300 ${phase === 'out' ? 'opacity-0' : 'opacity-100'}`}>
        <div className={`h-full bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full transition-all duration-1000 ${phase === 'in' ? 'w-0' : 'w-full'}`} />
      </div>
    </div>
  )
}
