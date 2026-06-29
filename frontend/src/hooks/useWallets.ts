import { useState, useEffect, useCallback } from 'react'

export interface WalletState {
  // Phantom / Solana
  solanaAddress: string | null
  solanaConnected: boolean
  solanaConnecting: boolean
  solanaInstalled: boolean
  connectSolana: () => Promise<void>
  disconnectSolana: () => void

  // MetaMask / Ethereum
  ethAddress: string | null
  ethConnected: boolean
  ethConnecting: boolean
  ethInstalled: boolean
  connectEth: () => Promise<void>
  disconnectEth: () => void

  // Freighter / Stellar
  stellarAddress: string | null
  stellarConnected: boolean
  stellarConnecting: boolean
  stellarInstalled: boolean
  connectStellar: () => Promise<void>
  disconnectStellar: () => void
}

// ─── helpers ────────────────────────────────────────────────────────────────
const getPhantom = () => (window as any)?.solana?.isPhantom ? (window as any).solana : null
const getMetaMask = () => (window as any)?.ethereum?.isMetaMask ? (window as any).ethereum : null
const getFreighter = () => (window as any)?.freighter ?? null

export function useWallets(): WalletState {
  // ── Solana ─────────────────────────────────────────────────────────────────
  const [solanaAddress, setSolanaAddress] = useState<string | null>(null)
  const [solanaConnecting, setSolanaConnecting] = useState(false)
  const [solanaInstalled, setSolanaInstalled] = useState(false)

  useEffect(() => {
    // Phantom injects after page load
    const check = () => setSolanaInstalled(!!getPhantom())
    check()
    window.addEventListener('load', check)
    return () => window.removeEventListener('load', check)
  }, [])

  // Auto-reconnect if already authorised
  useEffect(() => {
    const phantom = getPhantom()
    if (!phantom) return
    phantom.connect({ onlyIfTrusted: true })
      .then((res: any) => setSolanaAddress(res.publicKey.toString()))
      .catch(() => {})
  }, [])

  const connectSolana = useCallback(async () => {
    const phantom = getPhantom()
    if (!phantom) {
      window.open('https://phantom.app', '_blank')
      return
    }
    setSolanaConnecting(true)
    try {
      const res = await phantom.connect()
      setSolanaAddress(res.publicKey.toString())
    } catch (e) {
      console.error('Phantom connect error', e)
    } finally {
      setSolanaConnecting(false)
    }
  }, [])

  const disconnectSolana = useCallback(() => {
    getPhantom()?.disconnect()
    setSolanaAddress(null)
  }, [])

  // ── Ethereum ───────────────────────────────────────────────────────────────
  const [ethAddress, setEthAddress] = useState<string | null>(null)
  const [ethConnecting, setEthConnecting] = useState(false)
  const [ethInstalled, setEthInstalled] = useState(false)

  useEffect(() => {
    const check = () => setEthInstalled(!!getMetaMask())
    check()
    window.addEventListener('load', check)
    return () => window.removeEventListener('load', check)
  }, [])

  // Auto-reconnect
  useEffect(() => {
    const mm = getMetaMask()
    if (!mm) return
    mm.request({ method: 'eth_accounts' })
      .then((accounts: string[]) => { if (accounts[0]) setEthAddress(accounts[0]) })
      .catch(() => {})
    // Listen for account changes
    const handler = (accounts: string[]) => setEthAddress(accounts[0] ?? null)
    mm.on('accountsChanged', handler)
    return () => mm.removeListener('accountsChanged', handler)
  }, [])

  const connectEth = useCallback(async () => {
    const mm = getMetaMask()
    if (!mm) {
      window.open('https://metamask.io', '_blank')
      return
    }
    setEthConnecting(true)
    try {
      const accounts: string[] = await mm.request({ method: 'eth_requestAccounts' })
      setEthAddress(accounts[0] ?? null)
    } catch (e) {
      console.error('MetaMask connect error', e)
    } finally {
      setEthConnecting(false)
    }
  }, [])

  const disconnectEth = useCallback(() => setEthAddress(null), [])

  // ── Stellar / Freighter ────────────────────────────────────────────────────
  const [stellarAddress, setStellarAddress] = useState<string | null>(null)
  const [stellarConnecting, setStellarConnecting] = useState(false)
  const [stellarInstalled, setStellarInstalled] = useState(false)

  useEffect(() => {
    const check = () => setStellarInstalled(!!getFreighter())
    check()
    window.addEventListener('load', check)
    return () => window.removeEventListener('load', check)
  }, [])

  const connectStellar = useCallback(async () => {
    const freighter = getFreighter()
    if (!freighter) {
      window.open('https://www.freighter.app', '_blank')
      return
    }
    setStellarConnecting(true)
    try {
      await freighter.setAllowed()
      const address = await freighter.getPublicKey()
      setStellarAddress(address)
    } catch (e) {
      console.error('Freighter connect error', e)
    } finally {
      setStellarConnecting(false)
    }
  }, [])

  const disconnectStellar = useCallback(() => setStellarAddress(null), [])

  return {
    solanaAddress,
    solanaConnected: !!solanaAddress,
    solanaConnecting,
    solanaInstalled,
    connectSolana,
    disconnectSolana,

    ethAddress,
    ethConnected: !!ethAddress,
    ethConnecting,
    ethInstalled,
    connectEth,
    disconnectEth,

    stellarAddress,
    stellarConnected: !!stellarAddress,
    stellarConnecting,
    stellarInstalled,
    connectStellar,
    disconnectStellar,
  }
}
