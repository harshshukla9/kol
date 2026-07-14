import Link from "next/link";
import { signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { AnimateIn } from "@/components/AnimateIn";
import {
  ArrowRight,
  BarChart3,
  Shield,
  Zap,
  Wallet,
  Trophy,
  X,
  ChevronRight,
  Gift,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Matches hoodlens green hero */}
      <AnimateIn immediate variant="scale-in">
        <section className="overflow-hidden rounded-[16px] bg-rh-lime px-5 py-8 sm:rounded-[18px] sm:px-10 sm:py-11">
          <div className="mx-auto max-w-3xl">
            <h1 className="hl-brand animate-fade-up text-center text-[22px] leading-tight text-rh-dark sm:text-[28px]">
              Track KOL wallets before you miss the move.
            </h1>

            <div
              className="animate-fade-up mx-auto mt-5 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-stretch"
              style={{ animationDelay: "80ms" }}
            >
              <form
                className="flex-1"
                action={async () => {
                  "use server";
                  await signIn("twitter");
                }}
              >
                <Button
                  size="lg"
                  type="submit"
                  className="h-[46px] w-full rounded-[10px] bg-rh-dark text-rh-lime hover:bg-[#232823]"
                >
                  <X className="h-4 w-4" strokeWidth={2.5} />
                  Sign in with X
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
              <Link href="/leaderboard" className="sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-[46px] w-full rounded-[10px] border-rh-dark bg-white text-rh-dark hover:bg-white sm:w-auto"
                >
                  <Trophy className="h-4 w-4" />
                  Leaderboard
                </Button>
              </Link>
            </div>

            <p
              className="hl-mono animate-fade-up mt-4 text-center text-[12px] text-rh-dark"
              style={{ animationDelay: "140ms" }}
            >
              Free to browse · Wallet verify via EIP-191 · Live Robinhood Chain data
            </p>
          </div>
        </section>
      </AnimateIn>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Wallet,
            title: "Wallet Mapping",
            desc: "Paste or verify wallets via EIP-191. Verified badges for proven ownership.",
          },
          {
            icon: BarChart3,
            title: "PnL Engine",
            desc: "FIFO realized/unrealized PnL from DEX swaps indexed on-chain.",
          },
          {
            icon: Zap,
            title: "Snipe Detection",
            desc: "Flag tokens bought within minutes of pool creation.",
          },
          {
            icon: Gift,
            title: "Referrals",
            desc: "Unique codes with 2× compounding points: 2, 4, 8, 16…",
          },
        ].map((feature, i) => (
          <AnimateIn key={feature.title} delay={i * 70} variant="fade-up">
            <div className="interactive-card hl-card h-full p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-hl-green-soft text-hl-green-ink">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-[15px] font-bold text-rh-dark">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-rh-muted">{feature.desc}</p>
            </div>
          </AnimateIn>
        ))}
      </section>

      <AnimateIn variant="fade-up">
        <section className="hl-card p-6 sm:p-10">
          <h2 className="hl-brand mb-8 text-center text-[22px] text-rh-dark">How It Works</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: X,
                title: "Sign in with X",
                desc: "OAuth login creates your public Hood Lens profile.",
              },
              {
                step: "02",
                icon: Wallet,
                title: "Attach Wallets",
                desc: "Paste an address or connect and sign to verify ownership.",
              },
              {
                step: "03",
                icon: BarChart3,
                title: "Track & Refer",
                desc: "Indexer syncs swaps. Share your code and climb referral ranks.",
              },
            ].map((item, i) => (
              <div
                key={item.step}
                className="relative text-center"
              >
                {i < 2 && (
                  <ChevronRight className="absolute -right-4 top-6 hidden h-5 w-5 text-hl-border md:block" />
                )}
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rh-dark text-rh-lime transition-transform duration-300 hover:scale-110">
                  <item.icon className="h-5 w-5" strokeWidth={item.icon === X ? 2.5 : 2} />
                </div>
                <p className="hl-mono mb-1 text-[11px] font-medium uppercase tracking-wide text-rh-muted">
                  Step {item.step}
                </p>
                <h3 className="font-bold text-rh-dark">{item.title}</h3>
                <p className="mt-2 text-sm text-rh-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </AnimateIn>

      <section className="grid gap-4 md:grid-cols-2">
        <AnimateIn delay={40} variant="slide-left">
          <Link
            href="/referrals"
            className="interactive-card flex h-full flex-col justify-between rounded-[12px] bg-rh-dark p-6 text-white sm:p-8"
          >
            <div>
              <Shield className="mb-3 h-6 w-6 text-rh-lime" />
              <h3 className="hl-brand text-[22px]">Earn 2× referral points</h3>
              <p className="mt-2 text-sm text-white/70">
                Invite KOLs. Points scale 2, 4, 8, 16… Get your unique code.
              </p>
            </div>
            <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-[8px] bg-rh-lime px-4 py-2.5 text-xs font-bold text-rh-dark transition-transform group-hover:translate-x-0.5 hover:bg-hl-green-hover">
              Open referrals <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </AnimateIn>
        <AnimateIn delay={120} variant="slide-left">
          <Link
            href="/launches"
            className="interactive-card hl-card flex h-full flex-col justify-between p-6 sm:p-8"
          >
            <div>
              <Zap className="mb-3 h-6 w-6 text-rh-lime" />
              <h3 className="hl-brand text-[22px] text-rh-dark">Memecoin launches</h3>
              <p className="mt-2 text-sm text-rh-muted">
                NOXA launches with tracked KOL buyers, snipes, and combined PnL.
              </p>
            </div>
            <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-[8px] bg-rh-dark px-4 py-2.5 text-xs font-bold text-rh-lime">
              View launches <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </AnimateIn>
      </section>

      <p className="hl-mono pb-2 text-center text-[12px] text-rh-muted">
        Hood Lens · Powered by{" "}
        <a
          href="https://docs.robinhood.com/chain/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-rh-dark underline-offset-2 hover:underline"
        >
          Robinhood Chain
        </a>{" "}
        · Chain ID 4663
      </p>
    </div>
  );
}
