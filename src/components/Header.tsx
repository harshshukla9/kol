"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { CustomConnectWallet } from "./CustomConnectWallet";
import {
  BarChart3,
  Trophy,
  Home,
  Zap,
  Menu,
  X,
  LogIn,
  LogOut,
  Gift,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/launches", label: "Launches", icon: Zap },
  { href: "/referrals", label: "Referrals", icon: Gift },
] as const;

export function Header({ children }: { children?: ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [headerH, setHeaderH] = useState(0);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const sync = () => setHeaderH(el.getBoundingClientRect().height);
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 pt-[env(safe-area-inset-top)]"
    >
      <div className="border-b border-hl-border bg-white">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[60px] sm:gap-3 sm:px-4">
          <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rh-lime text-rh-dark transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <Search className="h-4 w-4 stroke-[2.75]" />
            </div>
            <span className="hl-brand truncate text-[16px] text-rh-dark transition-colors group-hover:text-hl-green-ink sm:text-[18px]">
              HoodKolScan
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all duration-200",
                  isActive(item.href)
                    ? "bg-rh-dark text-white"
                    : "text-rh-muted hover:bg-hl-surface hover:text-rh-dark"
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            ))}
            {session?.user?.username && (
              <Link
                href={`/${session.user.username}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all duration-200",
                  pathname === `/${session.user.username}`
                    ? "bg-rh-dark text-white"
                    : "text-rh-muted hover:bg-hl-surface hover:text-rh-dark"
                )}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden sm:block">
              <CustomConnectWallet variant="compact" />
            </div>
            {session ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Avatar className="h-8 w-8 ring-1 ring-hl-border">
                  <AvatarImage src={session.user?.image ?? ""} />
                  <AvatarFallback>{session.user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <Button variant="ghost" size="sm" onClick={() => signOut()}>
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Sign out</span>
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                className="hidden sm:inline-flex"
                onClick={() => signIn("twitter")}
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                Sign in
              </Button>
            )}

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hl-border text-rh-dark hover:bg-hl-surface sm:h-10 sm:w-10 md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden bg-rh-dark px-3 py-2 text-center text-white sm:px-4 sm:py-2.5">
        <div className="hl-shimmer pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <p className="hl-mono relative mx-auto max-w-7xl text-[11px] leading-snug text-white/90 sm:text-[12px]">
          <span className="sm:hidden">Robinhood Chain intelligence · KOLs, PnL & snipes</span>
          <span className="hidden sm:inline">
            The intelligence layer for Robinhood Chain. Track KOL wallets, PnL, snipes & referrals.
          </span>
        </p>
      </div>

      {children}

      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 bg-black/40 transition-opacity md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        style={{ top: headerH || undefined }}
        onClick={() => setOpen(false)}
      />
      <div
        className={cn(
          "absolute inset-x-0 top-full z-50 max-h-[min(75dvh,calc(100dvh-var(--hl-header-fallback,8rem)))] overflow-y-auto border-b border-hl-border bg-white px-3 py-3 shadow-lg transition-all sm:px-4 sm:py-4 md:hidden",
          open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        )}
      >
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold active:scale-[0.99]",
                isActive(item.href)
                  ? "bg-rh-dark text-white"
                  : "text-rh-muted hover:bg-hl-surface hover:text-rh-dark"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
          {session?.user?.username && (
            <Link
              href={`/${session.user.username}`}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold",
                pathname === `/${session.user.username}`
                  ? "bg-rh-dark text-white"
                  : "text-rh-muted hover:bg-hl-surface"
              )}
            >
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </Link>
          )}
        </nav>
        <div className="mt-3 space-y-3 border-t border-hl-border pt-3 sm:mt-4 sm:pt-4">
          <div className="sm:hidden">
            <CustomConnectWallet variant="full" className="w-full" />
          </div>
          {session ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-hl-border bg-hl-surface px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={session.user?.image ?? ""} />
                  <AvatarFallback>{session.user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <span className="truncate text-sm font-semibold">@{session.user?.username}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                <LogOut className="h-3.5 w-3.5" />
                Out
              </Button>
            </div>
          ) : (
            <Button className="w-full" variant="secondary" onClick={() => signIn("twitter")}>
              <LogIn className="h-4 w-4" />
              Sign in with X
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
