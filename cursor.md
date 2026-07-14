# KOL Wallet PnL Mapper — Build Spec

> Project context for Cursor AI while scaffolding and extending this repo.

## Confirmed chain: Robinhood Chain

Robinhood Chain is a **permissionless Layer 2 built on Arbitrum's stack (Arbitrum Orbit)** — EVM-compatible, ~100ms block times, **mainnet live** (docs: https://docs.robinhood.com/chain/).

Practical implications:
- Wallet connect = MetaMask / any EIP-1193 wallet via `wagmi` + `viem`
- Signature verification = EIP-191 `personal_sign`, verified with `viem`'s `verifyMessage`
- Mainnet: Chain ID `4663`, RPC `https://rpc.mainnet.chain.robinhood.com`
- Explorer: `https://robinhoodchain.blockscout.com`
- DEX: Uniswap V2 factory/router on mainnet (defaults baked into `config.ts`)

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, RSC, Server Actions) |
| Language | TypeScript |
| DB | MongoDB (Atlas) via Mongoose |
| Auth | NextAuth.js v5 — X OAuth 2.0 |
| Wallet | wagmi + viem + RainbowKit |
| On-chain | Robinhood Chain RPC via viem; `eth_getLogs` for swap events |
| Styling | Tailwind CSS + shadcn/ui (Robinhood brand: `#CCFF00`, `#1C180C`, `#7B910F`) |
| Charts | Recharts |
| Hosting | Vercel + MongoDB Atlas |

## Core Features

1. **X Login** — OAuth creates Profile keyed by `username` + `xId`
2. **Wallet Paste** — `verification: "pasted"`, unverified badge
3. **Wallet Connect + Verify** — EIP-191 signature → `verification: "verified"`
4. **PnL Engine** — FIFO ledger from DEX swap logs, snipe detection
5. **Public Dashboard** — per `/@username`, summary cards, positions, sniped feed, PnL chart
6. **Leaderboard** — ranked by PnL / win rate / sniped count
7. **Cron Sync** — every 15 min via Vercel Cron

## App Structure

```
src/app/
  page.tsx                    # landing
  leaderboard/page.tsx
  [username]/page.tsx         # KOL dashboard
  api/auth/[...nextauth]/route.ts
  api/wallets/route.ts
  api/wallets/verify/route.ts
  api/wallets/[id]/sync/route.ts
  api/cron/sync-wallets/route.ts
src/lib/
  db.ts, auth.ts, walletVerify.ts, wagmi.ts
  models/                     # Profile, Wallet, Transaction, Position, PnlSnapshot
  chain/                      # viemClient, parseSwapLogs, priceFeed, pnlEngine
src/components/               # UI + dashboard components
```

## Environment Variables

See `.env.local.example` for the full list.

## Build Order (completed)

1. ✅ Scaffold Next.js 16 + TS + Tailwind + shadcn/ui
2. ✅ MongoDB + Mongoose models
3. ✅ X OAuth (NextAuth) → Profile on sign-in
4. ✅ Paste wallet flow
5. ✅ Wallet connect + nonce + signature verification
6. ✅ Chain RPC client + swap log fetcher
7. ✅ Swap parser → Transaction docs
8. ✅ PnL engine → Position + PnlSnapshot
9. ✅ Public dashboard `[username]/page.tsx`
10. ✅ Leaderboard page
11. ✅ Cron + manual refresh (rate-limited)
12. ✅ Robinhood-themed UI polish
