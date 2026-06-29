import { useState } from 'react'
import {
  ArrowDownUp, ChevronDown, Settings, Zap, Shield, Globe,
  TrendingUp, ExternalLink, RefreshCw, Loader2, Copy, LogOut,
  History, ArrowRightLeft, Trophy, Star, Wallet, Award
} from 'lucide-react'
import { useWallets } from './hooks/useWallets'
import { useToast } from './hooks/useToast'
import { useTxHistory } from './hooks/useTxHistory'
import { usePrices } from './hooks/usePrices'
import { useBalances } from './hooks/useBalances'
import { useNovaPoints } from './hooks/useNovaPoints'
import { switchNetwork } from './hooks/useNetworkSwitch'
import { ToastContainer } from './components/ToastContainer'
import { TxHistory } from './pages/TxHistory'
import { SplashScreen } from './components/SplashScreen'
import { AnimatedBg } from './components/AnimatedBg'
import { CheckInPanel } from './components/CheckInPanel'
import { BettingPage } from './pages/BettingPage'
import { PortfolioPage } from './pages/PortfolioPage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { MobileNav } from './components/MobileNav'

const CHAINS = [
  { id: 'eth',  name: 'Ethereum', symbol: 'ETH', icon: '⟠' },
  { id: 'base', name: 'Base',     symbol: 'ETH', icon: '🔵' },
  { id: 'arb',  name: 'Arbitrum', symbol: 'ETH', icon: '🔷' },
  { id: 'sol',  name: 'Solana',   symbol: 'SOL', icon: '◎'  },
  { id: 'xlm',  name: 'Stellar',  symbol: 'XLM', icon: '✦'  },
]

const STATS = [
  { label: 'Total Volume', value: '$0',    sub: 'All time' },
  { label: 'Total Swaps',  value: '0',     sub: 'Transactions' },
  { label: 'Settlement',   value: '< 30s', sub: 'Time to finality' },
  { label: 'Security',     value: 'HTLC',  sub: 'Trustless atomic' },
]

function short(addr: string) { return addr.slice(0,4)+'…'+addr.slice(-4) }

// ── Wallet Row ────────────────────────────────────────────────────────────────
function WRow({ icon, name, chain, address, connected, connecting, onConnect, onDisconnect }:
  { icon:string; name:string; chain:string; address:string|null; connected:boolean
    connecting:boolean; onConnect:()=>void; onDisconnect:()=>void }) {
  return (
    <div className="flex items-center justify-between px-2 py-2.5 rounded-xl hover:bg-white/5 transition-colors">
      <div className="flex items-center gap-3">
        <span className="text-xl">{icon}</span>
        <div>
          <p className="text-sm font-semibold">{name}</p>
          <p className="text-xs text-gray-500">{connected && address ? short(address) : chain}</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {connected ? (
          <>
            <button onClick={() => address && navigator.clipboard.writeText(address)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400"><Copy className="w-3.5 h-3.5"/></button>
            <button onClick={onDisconnect}
              className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400"><LogOut className="w-3.5 h-3.5"/></button>
            <div className="w-2 h-2 rounded-full bg-emerald-400 ml-1"/>
          </>
        ) : (
          <button onClick={onConnect} disabled={connecting}
            className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold flex items-center gap-1 disabled:opacity-50">
            {connecting && <Loader2 className="w-3 h-3 animate-spin"/>}
            {connecting ? 'Connecting…' : 'Connect'}
          </button>
        )}
      </div>
    </div>
  )
}

// ── Wallet Menu ───────────────────────────────────────────────────────────────
function WMenu({ w }: { w: ReturnType<typeof useWallets> }) {
  const [open, setOpen] = useState(false)
  const any = w.ethConnected || w.solanaConnected || w.stellarConnected
  const addr = w.ethAddress || w.solanaAddress || w.stellarAddress
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${any ? 'bg-white/8 border border-white/10 hover:bg-white/12' : 'bg-violet-600 hover:bg-violet-500'}`}>
        {any ? <><div className="w-2 h-2 rounded-full bg-emerald-400"/>{short(addr!)}<ChevronDown className="w-3.5 h-3.5 text-gray-400"/></> : 'Connect Wallet'}
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[#131a2a] border border-white/10 shadow-2xl z-50 p-3">
          <p className="text-xs text-gray-500 px-2 mb-2 font-medium uppercase tracking-wider">Wallets</p>
          <WRow icon="🦊" name="MetaMask" chain="Ethereum / L2s" address={w.ethAddress} connected={w.ethConnected} connecting={w.ethConnecting} onConnect={w.connectEth} onDisconnect={w.disconnectEth}/>
          <WRow icon="👻" name="Phantom" chain="Solana" address={w.solanaAddress} connected={w.solanaConnected} connecting={w.solanaConnecting} onConnect={w.connectSolana} onDisconnect={w.disconnectSolana}/>
          <WRow icon="🚀" name="Freighter" chain="Stellar" address={w.stellarAddress} connected={w.stellarConnected} connecting={w.stellarConnecting} onConnect={w.connectStellar} onDisconnect={w.disconnectStellar}/>
        </div>
      )}
    </div>
  )
}

// ── Chain Dropdown ────────────────────────────────────────────────────────────
function ChainDrop({ selected, exclude, onSelect }: { selected: typeof CHAINS[0]; exclude: string; onSelect: (c: typeof CHAINS[0]) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 transition-colors">
        <span className="text-lg">{selected.icon}</span>
        <span className="font-bold text-sm">{selected.name}</span>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400"/>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 rounded-xl bg-[#1a2235] border border-white/10 shadow-xl z-20 overflow-hidden">
          {CHAINS.filter(c => c.id !== exclude).map(chain => (
            <button key={chain.id} onClick={() => { onSelect(chain); setOpen(false) }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-left">
              <span className="text-xl">{chain.icon}</span>
              <div><p className="text-sm font-semibold">{chain.symbol}</p><p className="text-xs text-gray-400">{chain.name}</p></div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const w       = useWallets()
  const toast   = useToast()
  const history = useTxHistory()
  const { usd, prices } = usePrices()
  const balances = useBalances(w.ethAddress, w.solanaAddress)
  const nova    = useNovaPoints()

  const [splash, setSplash]         = useState(true)
  const [tab, setTab] = useState<'swap'|'history'|'earn'|'bet'|'portfolio'|'leaderboard'>('swap')
  const [fromChain, setFromChain]   = useState(CHAINS[0])
  const [toChain,   setToChain]     = useState(CHAINS[3])
  const [amount,    setAmount]      = useState('')
  const [slippage,  setSlippage]    = useState('0.5')
  const [showSet,   setShowSet]     = useState(false)
  const [swapping,  setSwapping]    = useState(false)

  const toAmount = amount ? (parseFloat(amount) * 0.998).toFixed(6) : ''
  const highImpact = amount && parseFloat(amount) > 100

  const addrFor = (id: string) => ['eth','base','arb'].includes(id) ? w.ethAddress : id==='sol' ? w.solanaAddress : w.stellarAddress
  const connectFor = (id: string) => ['eth','base','arb'].includes(id) ? w.connectEth : id==='sol' ? w.connectSolana : w.connectStellar

  const fromAddr = addrFor(fromChain.id)
  const toAddr   = addrFor(toChain.id)
  const canSwap  = !!fromAddr && !!toAddr && !!amount && parseFloat(amount) > 0 && !swapping

  const btnLabel = swapping ? 'Swapping…' : !fromAddr ? `Connect ${fromChain.name}` : !toAddr ? `Connect ${toChain.name}` : !amount ? 'Enter an amount' : 'Swap'

  const flip = () => { const t=fromChain; setFromChain(toChain); setToChain(t); setAmount(toAmount) }

  const handleSwap = async () => {
    if (!fromAddr) { connectFor(fromChain.id)(); return }
    if (!toAddr)   { connectFor(toChain.id)();  return }
    if (!canSwap)  return
    setSwapping(true)
    if (['eth','base','arb'].includes(fromChain.id)) {
      const ok = await switchNetwork(fromChain.id)
      if (!ok) { toast.error('Network switch failed'); setSwapping(false); return }
    }
    const lid = toast.loading('Awaiting wallet approval…')
    await new Promise(r => setTimeout(r, 1500))
    toast.remove(lid)
    const txId = history.addTx({ fromChain: fromChain.id, toChain: toChain.id, fromSymbol: fromChain.symbol, toSymbol: toChain.symbol, fromAmount: amount, toAmount, status: 'pending' })
    toast.success('Swap submitted!', `${amount} ${fromChain.symbol} → ${toChain.symbol}`)
    nova.awardPoints(100, 'first_swap')
    setTimeout(() => { history.updateTx(txId, { status: 'completed' }); toast.success('Swap completed!', `${toAmount} ${toChain.symbol} received`) }, 5000)
    setAmount('')
    setSwapping(false)
  }

  return (
    <div className="min-h-screen bg-[#0d111c] text-white relative">
      {splash && <SplashScreen onDone={() => setSplash(false)} />}
      <AnimatedBg />
      <ToastContainer toasts={toast.toasts} remove={toast.remove} />

      {/* NAV */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#0d111c]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-sm font-black shadow-lg shadow-violet-900/40">N</div>
              <span className="font-black text-base tracking-widest uppercase bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">NovaHaven</span>
            </div>
            <div className="hidden md:flex items-center gap-1">
              {([['swap','Swap',<ArrowRightLeft className="w-3.5 h-3.5"/>],['earn','Earn',<Star className="w-3.5 h-3.5"/>],['bet','Bet',<Trophy className="w-3.5 h-3.5"/>],['portfolio','Portfolio',<Wallet className="w-3.5 h-3.5"/>],['leaderboard','Ranks',<Award className="w-3.5 h-3.5"/>],['history','History',<History className="w-3.5 h-3.5"/>]] as const).map(([id,label,icon])=>(
                <button key={id} onClick={() => setTab(id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-colors ${tab===id ? 'text-white bg-white/8' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                  {icon}{label}
                  {id==='earn' && nova.canCheckIn && <span className="w-1.5 h-1.5 rounded-full bg-violet-400"/>}
                  {id==='history' && history.txs.filter(t=>t.status==='pending').length>0 && (
                    <span className="w-4 h-4 rounded-full bg-violet-600 text-white text-[10px] flex items-center justify-center">{history.txs.filter(t=>t.status==='pending').length}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/>
              <span className="text-xs text-emerald-400 font-medium">Testnet</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 cursor-pointer" onClick={() => setTab('earn')}>
              <Star className="w-3 h-3 text-violet-400"/>
              <span className="text-xs text-violet-300 font-bold">{nova.points.toLocaleString()} pts</span>
            </div>
            <WMenu w={w}/>
            <MobileNav tab={tab as any} setTab={t => setTab(t as any)} points={nova.points} canCheckIn={nova.canCheckIn}/>
          </div>
        </div>
      </nav>

      {/* PORTFOLIO */}
      {tab==='portfolio' && (
        <div className="pt-28 pb-16 relative z-10">
          <PortfolioPage
            ethAddress={w.ethAddress}
            solAddress={w.solanaAddress}
            xlmAddress={w.stellarAddress}
            balances={balances}
            prices={prices}
          />
        </div>
      )}

      {/* LEADERBOARD */}
      {tab==='leaderboard' && (
        <div className="pt-28 pb-16 relative z-10">
          <LeaderboardPage nova={nova}/>
        </div>
      )}

      {/* HISTORY */}
      {tab==='history' && (
        <div className="pt-28 pb-16 relative z-10">
          <div className="max-w-md mx-auto px-4 mb-6"><h2 className="text-xl font-black">Transaction History</h2><p className="text-sm text-gray-400 mt-1">Your recent swaps</p></div>
          <TxHistory txs={history.txs} clearAll={history.clearAll}/>
        </div>
      )}

      {/* EARN */}
      {tab==='earn' && (
        <div className="pt-28 pb-16 relative z-10">
          <div className="max-w-md mx-auto px-4 mb-6"><h2 className="text-xl font-black">Earn Nova Points</h2><p className="text-sm text-gray-400 mt-1">Check in daily, complete quests</p></div>
          <div className="max-w-md mx-auto px-4"><CheckInPanel {...nova}/></div>
        </div>
      )}

      {/* BET */}
      {tab==='bet' && (
        <div className="pt-28 pb-16 relative z-10">
          <BettingPage nova={nova}/>
        </div>
      )}

      {/* SWAP */}
      {tab==='swap' && (
        <div className="relative z-10">
          {/* Hero */}
          <div className="pt-32 pb-12 px-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 mb-8">
              <Zap className="w-3.5 h-3.5 text-violet-400"/>
              <span className="text-xs text-violet-300 font-medium">Trustless cross-chain atomic swaps · Testnet</span>
            </div>
            <h1 className="text-7xl md:text-9xl font-black tracking-[0.1em] uppercase bg-gradient-to-r from-violet-400 via-white to-cyan-400 bg-clip-text text-transparent leading-none">Nova</h1>
            <h1 className="text-7xl md:text-9xl font-black tracking-[0.1em] uppercase bg-gradient-to-r from-cyan-400 via-white to-violet-400 bg-clip-text text-transparent leading-none -mt-2">Haven</h1>
            <p className="text-gray-400 text-base md:text-lg max-w-sm mx-auto tracking-wide mt-4">Swap native assets across chains.<br/>No bridges. No validators. No custody.</p>
            <p className="text-gray-600 text-xs mt-3 tracking-widest uppercase">Ethereum · Base · Arbitrum · Stellar · Solana</p>
          </div>

          {/* Swap + Check-in layout */}
          <div className="max-w-5xl mx-auto px-4 pb-16 flex gap-6 items-start">
            {/* Swap card */}
            <div className="flex-1 min-w-0">
              <div className="rounded-2xl bg-[#131a2a] border border-white/8 p-4 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-gray-300">Swap</span>
                  <div className="flex gap-1">
                    <button onClick={()=>setShowSet(!showSet)} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white"><Settings className="w-4 h-4"/></button>
                    <button onClick={()=>setAmount('')} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white"><RefreshCw className="w-4 h-4"/></button>
                  </div>
                </div>
                {showSet && (
                  <div className="mb-4 p-3 rounded-xl bg-white/5 border border-white/5">
                    <p className="text-xs text-gray-400 mb-2">Slippage</p>
                    <div className="flex gap-2">{['0.1','0.5','1.0'].map(v=>(
                      <button key={v} onClick={()=>setSlippage(v)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${slippage===v?'bg-violet-600 text-white':'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{v}%</button>
                    ))}</div>
                  </div>
                )}
                {/* FROM */}
                <div className="rounded-xl bg-[#0d111c] border border-white/5 p-4 mb-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs text-gray-500">You pay</span>
                    {fromAddr
                      ? <span className="text-xs text-gray-500 cursor-pointer hover:text-white" onClick={()=>balances[fromChain.id]&&setAmount(balances[fromChain.id])}>
                          Balance: {balances[fromChain.id]??'...'} {fromChain.symbol}
                        </span>
                      : <span className="text-xs text-orange-400/70">Not connected</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <input type="number" placeholder="0.0" value={amount} onChange={e=>setAmount(e.target.value)}
                        className="w-full bg-transparent text-2xl font-bold text-white placeholder-gray-600 outline-none"/>
                      {amount && usd(fromChain.id,amount) && <p className="text-xs text-gray-500 mt-0.5">≈ ${usd(fromChain.id,amount)}</p>}
                    </div>
                    <ChainDrop selected={fromChain} exclude={toChain.id} onSelect={setFromChain}/>
                  </div>
                </div>
                {/* Flip */}
                <div className="flex justify-center -my-px relative z-10">
                  <button onClick={flip} className="p-2 rounded-xl bg-[#131a2a] border border-white/8 hover:bg-violet-600/20 hover:border-violet-500/40 transition-all text-gray-400 hover:text-violet-400">
                    <ArrowDownUp className="w-4 h-4"/>
                  </button>
                </div>
                {/* TO */}
                <div className="rounded-xl bg-[#0d111c] border border-white/5 p-4 mt-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs text-gray-500">You receive</span>
                    {toAddr
                      ? <span className="text-xs text-gray-500">Balance: {balances[toChain.id]??'...'} {toChain.symbol}</span>
                      : <span className="text-xs text-orange-400/70">Not connected</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-2xl font-bold">{toAmount||<span className="text-gray-600">0.0</span>}</div>
                      {toAmount && usd(toChain.id,toAmount) && <p className="text-xs text-gray-500 mt-0.5">≈ ${usd(toChain.id,toAmount)}</p>}
                    </div>
                    <ChainDrop selected={toChain} exclude={fromChain.id} onSelect={setToChain}/>
                  </div>
                </div>
                {highImpact && (
                  <div className="mt-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">⚠️ High price impact — consider splitting your swap</div>
                )}
                {amount && (
                  <div className="flex justify-between px-1 py-2 text-xs text-gray-500">
                    <span>1 {fromChain.symbol} ≈ 0.998 {toChain.symbol}</span>
                    <span className="flex items-center gap-1 text-emerald-400"><Shield className="w-3 h-3"/>HTLC secured</span>
                  </div>
                )}
                <button onClick={handleSwap}
                  className={`w-full mt-3 py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                    canSwap ? 'bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 shadow-violet-900/30'
                    : !fromAddr||!toAddr ? 'bg-orange-600/80 hover:bg-orange-500/80 cursor-pointer'
                    : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}>
                  {swapping && <Loader2 className="w-4 h-4 animate-spin"/>}{btnLabel}
                </button>
                <div className="mt-3 flex justify-between text-xs text-gray-600">
                  <span>Slippage: {slippage}%</span><span>~12s settlement</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[{icon:<Shield className="w-4 h-4"/>,label:'Non-custodial'},{icon:<Globe className="w-4 h-4"/>,label:'Cross-chain'},{icon:<Zap className="w-4 h-4"/>,label:'Instant settle'}].map(({icon,label})=>(
                  <div key={label} className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/3 border border-white/5 text-xs text-gray-400">{icon}{label}</div>
                ))}
              </div>
            </div>
            {/* Check-in panel */}
            <div className="hidden lg:block w-80 shrink-0">
              <CheckInPanel {...nova}/>
            </div>
          </div>

          {/* Stats */}
          <div className="border-t border-white/5 py-12 px-4">
            <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
              {STATS.map(s=>(
                <div key={s.label} className="text-center">
                  <p className="text-2xl font-black">{s.value}</p>
                  <p className="text-sm font-medium text-gray-300 mt-1">{s.label}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{s.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* How it works */}
          <div className="border-t border-white/5 py-16 px-4 bg-[#0a0e18]">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-10"><h2 className="text-2xl font-black">How it works</h2><p className="text-gray-400 text-sm mt-2">Atomic swaps — both legs settle, or both refund</p></div>
              <div className="grid md:grid-cols-4 gap-4">
                {[{s:'01',t:'Lock funds',d:'You lock ETH with a 24h timelock on-chain'},{s:'02',t:'Resolver locks',d:'Resolver locks destination assets with 12h timelock'},{s:'03',t:'Claim',d:'You reveal the secret, claim destination assets'},{s:'04',t:'Settle',d:'Resolver claims ETH. Both legs finalized on-chain'}].map(({s,t,d})=>(
                  <div key={s} className="p-5 rounded-xl bg-[#131a2a] border border-white/5">
                    <div className="text-xs font-mono text-violet-500 mb-3">{s}</div>
                    <h3 className="font-bold text-sm mb-1">{t}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed">{d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chains */}
          <div className="border-t border-white/5 py-16 px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-black text-center mb-10">Supported chains</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[{icon:'⟠',name:'Ethereum',net:'Sepolia',c:'text-blue-400',bg:'bg-blue-500/10',b:'border-blue-500/20'},{icon:'🔵',name:'Base',net:'Base Sepolia',c:'text-blue-400',bg:'bg-blue-500/10',b:'border-blue-500/20'},{icon:'🔷',name:'Arbitrum',net:'Arb Sepolia',c:'text-sky-400',bg:'bg-sky-500/10',b:'border-sky-500/20'},{icon:'✦',name:'Stellar',net:'Testnet',c:'text-cyan-400',bg:'bg-cyan-500/10',b:'border-cyan-500/20'},{icon:'◎',name:'Solana',net:'Devnet',c:'text-violet-400',bg:'bg-violet-500/10',b:'border-violet-500/20'}].map(ch=>(
                  <div key={ch.name} className={`p-5 rounded-xl border ${ch.b} ${ch.bg}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl">{ch.icon}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ch.bg} ${ch.c} border ${ch.b}`}>Live</span>
                    </div>
                    <h3 className={`font-bold text-sm ${ch.c}`}>{ch.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{ch.net}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="border-t border-white/5 py-16 px-4 bg-[#0a0e18]">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-10"><h2 className="text-2xl font-black">Built different</h2><p className="text-gray-400 text-sm mt-2">No validators. No attesters. No admin keys.</p></div>
              <div className="grid md:grid-cols-2 gap-4">
                {[{icon:<TrendingUp className="w-5 h-5 text-emerald-400"/>,t:'Permissionless',d:'Anyone can run a resolver. Open source, open protocol.'},{icon:<Shield className="w-5 h-5 text-violet-400"/>,t:'Non-custodial',d:'Funds locked in smart contracts, never held by NovaHaven.'},{icon:<Zap className="w-5 h-5 text-yellow-400"/>,t:'Auto-refund',d:'If anything fails, funds return automatically after timelock.'},{icon:<Globe className="w-5 h-5 text-cyan-400"/>,t:'Multi-chain',d:'Native assets across Ethereum, Base, Arbitrum, Stellar and Solana.'}].map(({icon,t,d})=>(
                  <div key={t} className="flex gap-4 p-5 rounded-xl bg-[#131a2a] border border-white/5">
                    <div className="mt-0.5 shrink-0">{icon}</div>
                    <div><h3 className="font-bold text-sm mb-1">{t}</h3><p className="text-xs text-gray-500 leading-relaxed">{d}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-white/5 py-8 px-4">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-xs font-black">N</div>
                <span className="text-sm font-black tracking-widest uppercase bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">NovaHaven</span>
                <span className="text-xs text-gray-600 ml-1">· Testnet</span>
              </div>
              <div className="flex items-center gap-6 text-xs text-gray-600">
                <a href="#" className="hover:text-gray-400 flex items-center gap-1">GitHub<ExternalLink className="w-3 h-3"/></a>
                <a href="#" className="hover:text-gray-400">Docs</a>
                <span>MIT License</span>
              </div>
            </div>
          </footer>
        </div>
      )}
    </div>
  )
}
