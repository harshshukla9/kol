"use client";

import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { BarChart3, Trophy, Home, Zap } from "lucide-react";

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-rh-olive/20 bg-rh-dark/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rh-lime">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-rh-dark" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h2v2h-2v-2zm0-10h2v8h-2V7z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-rh-lime leading-none">KOL PnL</p>
            <p className="text-[10px] text-rh-muted">Robinhood Chain Mainnet</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className="flex items-center gap-1.5 text-sm text-rh-muted hover:text-rh-lime transition-colors">
            <Home className="h-4 w-4" /> Home
          </Link>
          <Link href="/leaderboard" className="flex items-center gap-1.5 text-sm text-rh-muted hover:text-rh-lime transition-colors">
            <Trophy className="h-4 w-4" /> Leaderboard
          </Link>
          <Link href="/launches" className="flex items-center gap-1.5 text-sm text-rh-muted hover:text-rh-lime transition-colors">
            <Zap className="h-4 w-4" /> Launches
          </Link>
          {session?.user?.username && (
            <Link
              href={`/${session.user.username}`}
              className="flex items-center gap-1.5 text-sm text-rh-muted hover:text-rh-lime transition-colors"
            >
              <BarChart3 className="h-4 w-4" /> Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <ConnectButton chainStatus="icon" showBalance={false} />
          {session ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={session.user?.image ?? ""} />
                <AvatarFallback>{session.user?.name?.[0]}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                Sign out
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => signIn("twitter")}>
              Sign in with X
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
