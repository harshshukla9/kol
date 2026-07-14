import Link from "next/link";
import { signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BarChart3, Shield, Zap, Wallet } from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative py-16 text-center">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-rh-lime/30 bg-rh-lime/10 px-4 py-1.5 text-sm text-rh-lime">
            <span className="h-2 w-2 rounded-full bg-rh-lime animate-pulse" />
            Built for Robinhood Chain
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-rh-foreground md:text-6xl">
            Track KOL Wallet{" "}
            <span className="text-rh-lime">PnL</span>
          </h1>
          <p className="text-lg text-rh-muted max-w-2xl mx-auto">
            Map X/Twitter profiles to on-chain wallets on Robinhood Chain. See verified PnL,
            memecoin positions, and sniped tokens — all in one public dashboard.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <form
              action={async () => {
                "use server";
                await signIn("twitter");
              }}
            >
              <Button size="lg" type="submit">
                Sign in with X
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            <Link href="/leaderboard">
              <Button variant="secondary" size="lg">
                View Leaderboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Wallet,
            title: "Wallet Mapping",
            desc: "Paste or verify wallets via EIP-191 signature. Verified badges for proven ownership.",
          },
          {
            icon: BarChart3,
            title: "PnL Engine",
            desc: "FIFO realized/unrealized PnL from DEX swap logs indexed directly on-chain.",
          },
          {
            icon: Zap,
            title: "Snipe Detection",
            desc: "Flag tokens bought within minutes of pool creation — catch early alpha.",
          },
          {
            icon: Shield,
            title: "Transparent",
            desc: "Pasted vs verified wallets are always labeled. No blending unverified stats.",
          },
        ].map((feature) => (
          <Card key={feature.title} className="hover:border-rh-lime/40 transition-colors">
            <CardContent className="pt-6 space-y-3">
              <feature.icon className="h-8 w-8 text-rh-lime" />
              <h3 className="font-semibold text-rh-lime">{feature.title}</h3>
              <p className="text-sm text-rh-muted">{feature.desc}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* How it works */}
      <section className="rounded-3xl border border-rh-olive/20 bg-rh-card p-8 md:p-12">
        <h2 className="text-2xl font-bold text-rh-lime mb-8 text-center">How It Works</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { step: "01", title: "Sign in with X", desc: "OAuth login creates your public KOL profile dashboard." },
            { step: "02", title: "Attach Wallets", desc: "Paste an address or connect MetaMask and sign to verify ownership." },
            { step: "03", title: "Track Performance", desc: "Background indexer syncs swaps, computes PnL, and detects snipes." },
          ].map((item) => (
            <div key={item.step} className="text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rh-lime text-rh-dark font-bold">
                {item.step}
              </div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-rh-muted">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Brand footer note */}
      <section className="text-center text-xs text-rh-muted pb-8">
        <p>
          Powered by{" "}
          <a
            href="https://docs.robinhood.com/chain/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-rh-lime hover:underline"
          >
            Robinhood Chain
          </a>{" "}
          — EVM-compatible L2 on Arbitrum Orbit · Chain ID 4663 (mainnet)
        </p>
      </section>
    </div>
  );
}
