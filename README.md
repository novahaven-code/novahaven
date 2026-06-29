<p align="center">
  <img src="frontend/public/images/novahaven-logo.svg" alt="NovaHaven" width="80" />
</p>

<h1 align="center">N O V A H A V E N</h1>

<p align="center">
  <strong>Trustless cross-chain atomic swaps — Ethereum · Base · Arbitrum · Stellar · Solana</strong><br/>
  No validators. No attesters. No bridges. No custody.
</p>

<p align="center">
  <a href="https://github.com/nova-haven/nova-haven-core/actions"><img src="https://github.com/nova-haven/nova-haven-core/actions/workflows/ci.yml/badge.svg" alt="CI"/></a>
  <img src="https://img.shields.io/badge/status-testnet-orange" alt="status"/>
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="license"/>
  <img src="https://img.shields.io/badge/node-%3E%3D22.0.0-green" alt="node"/>
  <img src="https://img.shields.io/badge/pnpm-8.15.0-yellow" alt="pnpm"/>
  <img src="https://img.shields.io/badge/solidity-0.8.24-363636" alt="solidity"/>
</p>

<p align="center">
  <a href="https://sepolia.etherscan.io/address/0xb352339BEb146f2699d28D736700B953988bB178">Sepolia HTLCEscrow</a> ·
  <a href="https://sepolia.etherscan.io/address/0x7D9ce70Aa40E144E8BbE266a0dc3b3F91B6D1D99">Sepolia ResolverRegistry</a> ·
  <a href="https://stellar.expert/explorer/testnet/contract/CDIKSJKVMXKGBRD3BBEBMF7Q4GQJ52ECU6R6G5HEKXKXVGGWK2CTA6JK">Stellar Testnet HTLC</a> ·
  <a href="https://github.com/nova-haven/nova-haven-core/actions">CI</a>
</p>

> ⚠️ **Testnet only** — do not use real funds. Contracts are unaudited. Mainnet is gated until an independent audit (target Q1 2027).

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Supported Chains](#supported-chains)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Frontend](#frontend)
- [Smart Contracts](#smart-contracts)
- [Environment Variables](#environment-variables)
- [Test Coverage](#test-coverage)
- [Security Model](#security-model)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

NovaHaven is a non-custodial cross-chain swap protocol. Funds are locked in Hash Time-Lock Contracts (HTLCs) on each chain simultaneously. Settlement is a `sha256` preimage reveal — not a multisig, not an attester signature.

The Ethereum-side `HTLCEscrow` mirrors the Soroban HTLC on Stellar. Both contracts verify the same hashlock, so a single preimage settles both legs atomically. If anything fails — coordinator offline, resolver down, RPC unavailable — locked funds either settle to the beneficiary or **refund permissionlessly** to the sender after the timelock expires. There is no state where funds are stuck under operator control.

---

## Features

| Feature | Description |
|---|---|
| 🔄 **Atomic Swaps** | Both legs settle or both refund — no partial fills |
| 🔐 **Non-custodial** | Funds locked in on-chain HTLCs, never held by NovaHaven |
| ⚡ **Fast Settlement** | ~12s average with active resolvers |
| 🌍 **Multi-chain** | Ethereum, Base, Arbitrum, Stellar, Solana |
| � **Dual hashlock** | Accepts both `sha256` (Stellar/Soroban) and `keccak256` (EVM) on the same hashlock |
| �💰 **Real prices** | Live USD values via CoinGecko |
| ⭐ **Nova Points** | Daily check-in rewards, quests, referral system |
| 🏆 **Sports Betting** | Trustless World Cup & Premier League betting with XLM |
| 📊 **Portfolio** | Multi-chain balance tracker with faucet links |
| 🥇 **Leaderboard** | Weekly Nova Points rankings |
| 📱 **Mobile-ready** | Responsive design with hamburger nav |

---

## Supported Chains

| Chain | Network | Asset | Status |
|---|---|---|---|
| Ethereum | Sepolia | ETH | ✅ Live |
| Base | Base Sepolia | ETH | ✅ Live |
| Arbitrum | Arbitrum Sepolia | ETH | ✅ Live |
| Stellar | Testnet | XLM | ✅ Live |
| Solana | Devnet | SOL | 🔜 Pending deployment |

---

## How It Works

```
User locks ETH (24h timelock)    →    Resolver locks XLM/SOL (12h timelock)
                                                    ↓
                                       User claims XLM/SOL, revealing secret
                                                    ↓
Resolver claims ETH using secret  ←   Secret is now public on-chain
```

Both legs settle, or both legs refund. The 12h vs 24h timelock gap ensures the resolver's refund always expires before the user's source-chain lock — so neither party can be left holding a settled leg with no recourse.

### Refund Safety Layers

| Layer | Trigger | Latency |
|---|---|---|
| On-chain HTLC refund | `timelock` expires; anyone calls `refundOrder` | ≤ 24h |
| Frontend refund dialog | "Refund" button in transaction history | User-driven |
| Automatic inline refund | Destination leg fails during relay | < 30s |
| Background watchdog | Swap pending > 5 min; background scanner fires | < 6 min |

---

## Architecture

```
nova-haven-core/
├── contracts/          Solidity — HTLCEscrow + ResolverRegistry (Ethereum / L2s)
├── soroban/            Rust — Soroban HTLC + ResolverRegistry (Stellar)
├── packages/
│   └── sdk/            @novahaven/sdk — shared TS types, HTLC clients, state machine
├── coordinator/        Order-book service (SQLite/Postgres, REST, never holds keys)
│   ├── src/
│   │   ├── listeners/      Ethereum + Soroban + Solana event listeners
│   │   ├── services/       OrderService, SecretService, QuoteService
│   │   ├── persistence/    Schema, migrations, repository
│   │   ├── server/         Express routes (/orders, /quotes, /secrets, /metrics)
│   │   └── state-machine/  Shared order state machine
│   └── migrations/
├── relayer/            Bridge relay service (gas tracker, refund watchdog)
├── resolver/           Open-source resolver runner + Docker image
├── frontend/           React + Vite dApp
│   └── src/
│       ├── components/     Reusable UI (AnimatedBg, MobileNav, SplashScreen, Toast)
│       ├── pages/          Full page views (SwapPage, BettingPage, PortfolioPage …)
│       ├── hooks/          All React hooks (useWallets, usePrices, useNovaPoints …)
│       ├── lib/            Pure utility functions
│       ├── config/         Network configuration
│       └── types/          TypeScript interfaces
└── e2e/                Cross-chain differential test harness
```

---

## Quick Start

### Prerequisites

- Node.js >= 22.0.0
- pnpm >= 8.15.0
- Rust stable + `wasm32-unknown-unknown` target (for Soroban contracts)
- [`stellar-cli`](https://developers.stellar.org/docs/tools/developer-tools/cli/stellar-cli)
- [Foundry](https://book.getfoundry.sh/getting-started/installation) (for `forge` tests)

### Dev Container (Recommended)

Open the repo in VS Code with the [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers). All prerequisites install automatically.

### Native Setup

```bash
git clone https://github.com/nova-haven/nova-haven-core
cd nova-haven-core
pnpm install
cp env.example .env
```

Edit `.env` with your RPC URLs and keys (see [Environment Variables](#environment-variables)), then:

```bash
# 1. Build the shared SDK first (other packages depend on it)
pnpm --filter @novahaven/sdk build

# 2. Start the frontend dev server
pnpm --filter @novahaven/frontend dev
# → http://localhost:5173
```

### Running Everything

```bash
# Compile + test Solidity contracts (Hardhat)
pnpm --filter @novahaven/contracts compile
pnpm --filter @novahaven/contracts test

# Run Solidity tests with Forge (Foundry)
cd contracts && forge test

# Test Soroban contracts
cd soroban && cargo test

# Start the coordinator (order book + API)
pnpm --filter @novahaven/coordinator dev

# Start the relayer (watchdog + gas tracker)
pnpm --filter @novahaven/relayer dev

# Or start everything at once
pnpm dev
```

---

## Frontend

Built with React 18 + Vite + Tailwind CSS.

### Wallet Support

| Wallet | Chain | Connection |
|---|---|---|
| MetaMask | Ethereum, Base, Arbitrum | `window.ethereum` |
| Phantom | Solana | `window.solana` |
| Freighter | Stellar | `window.freighter` |

All three wallets can connect simultaneously. The app auto-switches MetaMask to the correct network (Sepolia / Base Sepolia / Arbitrum Sepolia) when you select a source chain.

### Nova Points System

- **+10 pts** per daily check-in
- **+50 pts** bonus every 7-day streak
- **+100 pts** per successful referral
- Quests for first swap, first bet, and streak milestones
- Weekly leaderboard reset

---

## Smart Contracts

### Contract Overview

| Contract | Description |
|---|---|
| `HTLCEscrow` | Core HTLC. Locks ERC20 or native ETH; settles on preimage reveal or refunds after timelock. Non-custodial — no admin escape hatch. |
| `ResolverRegistry` | Stake/slash registry. Resolvers post ERC20 stake to become eligible to fill orders. Owner (DAO/multisig) can slash misbehaving resolvers. |

Key parameters:

| Parameter | Value |
|---|---|
| `MIN_TIMELOCK` | 300s (5 minutes) |
| `MAX_TIMELOCK` | 86400s (24 hours) |
| `PAYOUT_GAS_STIPEND` | 30,000 gas |
| Hashlock algorithms | `sha256` (Stellar interop) + `keccak256` (EVM interop) |

### Deployed Addresses (Testnet — deployed 2026-05-14)

| Contract | Chain | Address |
|---|---|---|
| `HTLCEscrow` | Sepolia | [`0xb352339BEb146f2699d28D736700B953988bB178`](https://sepolia.etherscan.io/address/0xb352339BEb146f2699d28D736700B953988bB178) |
| `ResolverRegistry` | Sepolia | [`0x7D9ce70Aa40E144E8BbE266a0dc3b3F91B6D1D99`](https://sepolia.etherscan.io/address/0x7D9ce70Aa40E144E8BbE266a0dc3b3F91B6D1D99) |
| `novahaven-htlc` | Stellar testnet | [`CDIKSJKVMXKGBRD3BBEBMF7Q4GQJ52ECU6R6G5HEKXKXVGGWK2CTA6JK`](https://stellar.expert/explorer/testnet/contract/CDIKSJKVMXKGBRD3BBEBMF7Q4GQJ52ECU6R6G5HEKXKXVGGWK2CTA6JK) |
| `novahaven-resolver-registry` | Stellar testnet | [`CBSR7Z4MHLPMLFFM5K3PK3YLZAVCOMJ4KPVRWO4VPL3FF64MSTIZ4WGF`](https://stellar.expert/explorer/testnet/contract/CBSR7Z4MHLPMLFFM5K3PK3YLZAVCOMJ4KPVRWO4VPL3FF64MSTIZ4WGF) |
| Anchor HTLC | Solana devnet | Pending deployment |

The full deployment manifest (RPC endpoints, deployer addresses, tx hashes) lives in [`deployments.testnet.json`](deployments.testnet.json).

### Deploy

```bash
cp env.example .env  # set RELAYER_PRIVATE_KEY and RPC URLs

# Sepolia
pnpm --filter @novahaven/contracts deploy:sepolia

# Mainnet (post-audit only)
pnpm --filter @novahaven/contracts deploy:mainnet
```

Or using Hardhat directly from the `contracts/` directory:

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network sepolia
```

### Running a Resolver

Anyone who stakes into `ResolverRegistry` can run a resolver:

```bash
# Register (stakes configured in env)
docker run ghcr.io/novahaven/resolver:latest register

# Start filling orders
docker run ghcr.io/novahaven/resolver:latest run
```

---

## Environment Variables

Copy `env.example` to `.env` and fill in your values. Full documentation is in [`env.example`](env.example).

### Core variables

| Variable | Used by | Description |
|---|---|---|
| `NETWORK_MODE` | all | `testnet` or `mainnet` |
| `SEPOLIA_RPC_URL` | relayer, coordinator | Sepolia RPC URL |
| `MAINNET_RPC_URL` | relayer, coordinator | Mainnet RPC URL |
| `INFURA_API_KEY` | relayer, coordinator, frontend | Infura project key (fallback for RPC URLs) |
| `RELAYER_PRIVATE_KEY` | relayer | ETH signing key for relay transactions |
| `RESOLVER_STELLAR_SECRET` | resolver | Stellar signing key |
| `SOLANA_RPC_URL` | coordinator | Solana RPC endpoint |
| `DATABASE_URL` | coordinator | SQLite (`file:./NovaHaven.db`) or PostgreSQL |
| `COORDINATOR_PORT` | coordinator | API port (default `3001`) |
| `ETHERSCAN_API_KEY` | contracts | For contract verification |
| `VITE_API_BASE_URL` | frontend | Coordinator API base URL |
| `VITE_SEPOLIA_RPC_URL` | frontend | Sepolia RPC for browser wallet |
| `VITE_INFURA_API_KEY` | frontend | Infura key for frontend RPC (scope by HTTP referrer) |
| `VITE_NETWORK_MODE` | frontend | `testnet` or `mainnet` |

---

## Test Coverage

| Layer | Test count | Framework |
|---|---|---|
| Soroban HTLC | 10 | Rust `#[contracttest]` |
| Soroban ResolverRegistry | 6 | Rust `#[contracttest]` |
| EVM HTLCEscrow | 15 | Hardhat + Chai |
| EVM ResolverRegistry | 6 | Hardhat + Chai |
| SDK | 8 | Vitest |
| Coordinator | 4 | Vitest |

All suites run on every pull request via GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

---

## Security Model

### Threat comparison

| Attack vector | Validator bridge | NovaHaven |
|---|---|---|
| Compromise off-chain signers | **Funds lost** | No effect — no signers |
| Compromise attester | **Funds lost** | No effect — no attesters |
| Coordinator goes offline | Funds stuck | Auto-refund after timelock |
| Break `sha256` | Safe | Funds at risk (breaks all of crypto) |
| Compromise chain consensus | Funds at risk | Funds at risk (inherited) |

### Fund movement guarantees

Funds locked in `HTLCEscrow` move under exactly two conditions:

1. A caller submits a 32-byte preimage where `sha256(preimage) == hashlock` **or** `keccak256(preimage) == hashlock`, before `timelock` expires → funds go to `beneficiary`.
2. `timelock` has expired → anyone calls `refundOrder`, funds return to `refundAddress`.

There is no admin escape hatch, no `emergencyWithdraw`, and no `pause`. The deployer cannot move locked funds.

### ResolverRegistry isolation

`ResolverRegistry` is a separate contract. A full registry compromise can deactivate resolvers (blocking new order creation) but **cannot touch funds locked in `HTLCEscrow`**. Users can always claim or refund directly.

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Write conventional commits: `git commit -m "feat: add X"`
4. Push and open a pull request against `main`

Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before submitting. All PRs require passing CI and at least one reviewer approval.

---

## License

MIT — see [`LICENSE`](LICENSE).

---

<p align="center">
  Built with ❤️ by the NovaHaven team · <a href="https://github.com/nova-haven">GitHub</a>
</p>
