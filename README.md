# HoodKolScan

Public dashboard mapping **KOL X/Twitter profiles → on-chain wallets** on [Robinhood Chain](https://docs.robinhood.com/chain/), with verified PnL, memecoin positions, sniped token detection, and referrals.

**HoodKolScan** — KOL wallet intelligence on Robinhood Chain.

## Tech Stack

- **Next.js 16** (App Router, RSC, Server Actions)
- **MongoDB** (Atlas) via Mongoose
- **NextAuth.js v5** — X (Twitter) OAuth 2.0
- **wagmi + viem + RainbowKit** — EVM wallet connect (EIP-191 signatures)
- **Robinhood Chain** mainnet (Chain ID `4663`, Arbitrum Orbit L2)
- **Tailwind CSS + shadcn/ui** — Robinhood-inspired dark theme (`#CCFF00`, `#1C180C`, `#7B910F`)
- **Recharts** — PnL charts
- **Vercel** — hosting + cron jobs

## Quick Start

```bash
cp .env.local.example .env.local
# Fill in MONGODB_URI, NEXTAUTH_SECRET, TWITTER_CLIENT_ID/SECRET, WALLETCONNECT_PROJECT_ID

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

See [`.env.local.example`](.env.local.example) for the full list. Key values:

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `TWITTER_CLIENT_ID` / `TWITTER_CLIENT_SECRET` | X OAuth 2.0 app credentials |
| `CHAIN_RPC_URL` | `https://rpc.mainnet.chain.robinhood.com` (default) |
| `CHAIN_ID` | `4663` (mainnet) |
| `DEX_ROUTER_ADDRESS` / `DEX_FACTORY_ADDRESS` | Uniswap V2 on mainnet (pre-filled in `.env.local.example`) |
| `CRON_SECRET` | Protects `/api/cron/sync-wallets` |

## Features

- **X Login** — OAuth creates a public KOL profile
- **Wallet Paste** — Community-sourced addresses with `Pasted` badge
- **Wallet Verify** — EIP-191 `personal_sign` → `Verified ✓` badge
- **PnL Engine** — FIFO ledger from DEX swap logs via `eth_getLogs`
- **Snipe Detection** — Flags buys within `SNIPE_WINDOW_SECONDS` of pool creation
- **Leaderboard** — Ranked by total PnL, win rate, or sniped count
- **Cron Sync** — Every 15 min via Vercel Cron

## Project Structure

```
src/
  app/                  # Pages + API routes
  components/           # UI components
  lib/
    models/             # Mongoose schemas
    chain/              # viem client, swap parser, PnL engine
    auth.ts             # NextAuth config
  providers/            # wagmi + RainbowKit + Session
```

## Deploy

```bash
# Vercel
vercel deploy

# Set all env vars in Vercel dashboard
# Cron job runs automatically via vercel.json
```

## Chain Reference

- [Robinhood Chain Docs](https://docs.robinhood.com/chain/)
- Mainnet RPC: `https://rpc.mainnet.chain.robinhood.com`
- Explorer: `https://robinhoodchain.blockscout.com`
